import { updateVienna, stopVienna, startVienna } from "./vienna";
import { renderJazz } from "./firefly";

type Effect = "click" | "bell" | "glass";
let context: AudioContext | undefined;
let master: GainNode | undefined;
let sceneVolume = 1;
let muted = false;
const buffers = new Map<Effect, AudioBuffer>();
const playing = new Set<AudioBufferSourceNode>();

// Build each effect once, then reuse its samples for every strike.
function synthesize(audio: AudioContext, effect: Effect) {
  const duration = { click: 0.055, bell: 1.6, glass: 1.25 }[effect];
  const rate = audio.sampleRate;
  const buffer = audio.createBuffer(1, Math.ceil(duration * rate), rate);
  const samples = buffer.getChannelData(0);
  const tone = (frequency: number, decay: number, volume: number, delay = 0) => {
    const start = Math.round(delay * rate);
    for (let i = start; i < samples.length; i++) {
      const t = (i - start) / rate;
      samples[i] += volume * Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t / decay);
    }
  };
  if (effect === "click") {
    tone(1360, 0.006, 0.17);
    tone(2450, 0.003, 0.12);
    tone(740, 0.007, 0.12, 0.006);
  } else if (effect === "bell") {
    [784, 988, 1175].forEach((frequency, i) => {
      tone(frequency, 0.28, 0.14, i * 0.12);
      tone(frequency * 2.01, 0.16, 0.045, i * 0.12);
    });
  } else if (effect === "glass") {
    for (const delay of [0, 0.075]) {
      const pitch = delay ? 1720 : 1540;
      tone(pitch, 0.24, 0.14, delay);
      tone(pitch * 1.006, 0.19, 0.09, delay);
      tone(pitch * 2.61, 0.065, 0.08, delay);
      tone(pitch * 3.7, 0.018, 0.07, delay);
    }
  }
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.tanh(samples[i]) * Math.min(1, i / 30, (samples.length - i) / 500);
  }
  return buffer;
}

export function prepareSound() {
  if (muted || !window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = sceneVolume;
    master.connect(context.destination);
  }
  void context.resume().catch(() => {});
}

export function playSound(effect: Effect, volume = 1, speed = 1) {
  if (muted || !context || context.state !== "running") return;
  let buffer = buffers.get(effect);
  if (!buffer) {
    buffer = synthesize(context, effect);
    buffers.set(effect, buffer);
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  const gain = context.createGain();
  gain.gain.value = volume;
  source.playbackRate.value = speed;
  source.connect(gain).connect(master!);
  playing.add(source);
  source.onended = () => playing.delete(source);
  source.start();
}

export function stopSound() {
  for (const source of playing) source.stop();
  playing.clear();
}

export function toggleSound() {
  muted = !muted;
  if (muted) {
    stopSound();
    stopStreet();
    stopVienna();
    stopCityMusic();
    for (const track of moscowTracks) track.pause();
  } else {
    prepareSound();
    resumeMoscow();
  }
  return !muted;
}

export function fadeSound(target: number, duration: number) {
  sceneVolume = target;
  if (!master || !context) return;
  const now = context.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(target, now + duration / 1000);
}

function music(file: string, volume: number) {
  prepareSound();
  const track = new Audio(`./sound/${file}.mp3`);
  track.loop = true;
  if (context && master) {
    const gain = context.createGain();
    gain.gain.value = volume;
    context.createMediaElementSource(track).connect(gain).connect(master);
  } else {
    track.volume = volume;
  }
  return track;
}

let streetTracks: HTMLAudioElement[] = [];

let intro: HTMLAudioElement | undefined;
let beijing: HTMLAudioElement | undefined;
const cityMusic: Record<string, HTMLAudioElement> = {};

export function startCityMusic(id: "vienna" | "pyongyang") {
  if (muted) return;
  prepareSound();
  const track = cityMusic[id] ??= music(id, id === "vienna" ? 0.31 : 0.5);
  if (track.paused) void track.play().catch(() => {});
  if (id === "vienna" && context && master) startVienna(context, master);
}

export function stopCityMusic() {
  for (const track of Object.values(cityMusic)) track.pause();
}

export function startBeijing() {
  if (muted) return;
  prepareSound();
  beijing ??= music("beijing", 0.48);
  if (beijing.paused) void beijing.play().catch(() => {});
}

export function stopBeijing() {
  beijing?.pause();
}

export function startIntro() {
  if (muted) return;
  prepareSound();
  if (!intro) {
    intro = music("moscow-intro", 0.48);
  }
  if (intro.paused) void intro.play().catch(() => {});
}

export function pauseIntro() {
  intro?.pause();
}

export function resetIntro() {
  if (!intro) return;
  intro.pause();
  intro.currentTime = 0;
}

export function startStreet() {
  prepareSound();
  if (muted) return;
  if (!streetTracks.length) {
    streetTracks = [
      { file: "bangkok", volume: 0.3 },
      { file: "bangkok-beat", volume: 0.62 },
    ].map(({ file, volume }) => music(file, volume));
  }
  for (const track of streetTracks) {
    if (track.paused) void track.play().catch(() => {});
  }
}

export function stopStreet() {
  for (const track of streetTracks) track.pause();
}

let jazz: AudioBuffer | undefined;
let band: { source: AudioBufferSourceNode; volume: GainNode } | undefined;

export function startJazz() {
  prepareSound();
  if (!context || muted || band) return;
  jazz ??= renderJazz(context);
  const source = context.createBufferSource();
  const volume = context.createGain();
  source.buffer = jazz;
  source.loop = true;
  source.connect(volume).connect(master!);
  volume.gain.setValueAtTime(0, context.currentTime);
  volume.gain.linearRampToValueAtTime(0.72, context.currentTime + 0.6);
  source.start();
  band = { source, volume };
}

export function stopJazz() {
  if (!context || !band) return;
  const now = context.currentTime;
  band.volume.gain.cancelScheduledValues(now);
  band.volume.gain.setTargetAtTime(0, now, 0.09);
  band.source.stop(now + 0.5);
  band = undefined;
}

const moscowTracks: HTMLAudioElement[] = [];
let activeTracks = 0;

function resumeMoscow() {
  if (muted) return;
  for (const track of moscowTracks.slice(0, activeTracks)) {
    if (!track.ended && track.paused) void track.play().catch(() => {});
  }
}

export function startMoscow(stage: number) {
  activeTracks = stage;
  if (!context) return;
  if (moscowTracks.length) return resumeMoscow();
  const tracks = [
    { name: "moscow", volume: 0.56, loop: true },
    { name: "fireworks", volume: 0.32, loop: true },
    { name: "chimes", volume: 0.42, loop: false },
  ];
  for (const { name, volume, loop } of tracks) {
    const track = new Audio("./sound/" + name + ".mp3");
    track.loop = loop;
    const gain = context.createGain();
    gain.gain.value = volume;
    context.createMediaElementSource(track).connect(gain).connect(master!);
    moscowTracks.push(track);
  }
  resumeMoscow();
}

export function stopMoscow() {
  for (const track of moscowTracks) {
    track.pause();
    track.removeAttribute("src");
    track.load();
  }
  moscowTracks.length = 0;
  activeTracks = 0;
}

export function playVienna(tramX: number, heroX: number, cafes: number[], paused: boolean) {
  if (!context || muted || context.state !== "running") return;
  const cafeDistance = Math.min(...cafes.map(x => Math.abs(x - heroX)));
  updateVienna(context, tramX - heroX, cafeDistance, paused);
}
