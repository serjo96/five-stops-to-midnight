import { updateVienna, stopVienna, startVienna } from "./vienna";
import { renderJazz } from "./firefly";

type Effect = "impact" | "rewind" | "shaker" | "click" | "shipBell" | "bell" | "glass" | "phone";
let context: AudioContext | undefined;
let master: GainNode | undefined;
let sceneVolume = 1;
let muted = false;
const buffers = new Map<Effect, AudioBuffer>();
const playing = new Set<AudioBufferSourceNode>();

// Build each effect once, then reuse its samples for every strike.
function synthesize(audio: AudioContext, effect: Effect) {
  const duration = { impact: 1.1, rewind: 2.8, shaker: 0.8, click: 0.055, shipBell: 2.6, bell: 1.6, glass: 1.25, phone: 0.7 }[effect];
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
  if (effect === "impact") {
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate;
      samples[i] = Math.exp(-5*t) * Math.sin(2*Math.PI*(46*t + 7*(1-Math.exp(-12*t)))) * .68
        + (Math.random()-.5) * Math.exp(-25*t) * .32;
    }
  } else if (effect === "shaker") {
    let last = 0;
    for (let i = 0; i < samples.length; i++) {
      const noise = Math.random() - 0.5;
      const pulse = Math.sin(Math.PI * (i / rate * 6 % 1)) ** 6;
      samples[i] = (noise - last) * pulse * 0.16;
      last = noise;
    }
  } else if (effect === "click") {
    tone(1360, 0.006, 0.17);
    tone(2450, 0.003, 0.12);
    tone(740, 0.007, 0.12, 0.006);
  } else if (effect === "shipBell") {
    tone(472, 0.85, 0.26);
    tone(945, 0.65, 0.32);
    tone(952, 0.59, 0.14);
    tone(1134, 0.51, 0.2);
    tone(1420, 0.38, 0.17);
    tone(1982, 0.24, 0.13);
    tone(2860, 0.07, 0.14);
    tone(4110, 0.022, 0.12);
  } else if (effect === "bell") {
    [784, 988, 1175].forEach((frequency, i) => {
      tone(frequency, 0.28, 0.14, i * 0.12);
      tone(frequency * 2.01, 0.16, 0.045, i * 0.12);
    });
  } else if (effect === "phone") {
    tone(145, 0.08, 0.16);
    tone(290, 0.07, 0.065);
    tone(145, 0.08, 0.13, 0.14);
    tone(880, 0.10, 0.12, 0.25);
    tone(1318, 0.13, 0.12, 0.32);
  } else if (effect === "rewind") {
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate;
      const envelope = Math.sin(Math.PI * t / duration);
      samples[i] = envelope * (0.09 * Math.sin(2 * Math.PI * (320 * t + 115 * t * t)) + 0.06 * (Math.random() - 0.5));
    }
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
  if (prologueTrack?.paused) void prologueTrack.play().catch(() => {});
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
  for (const track of foreground) track.muted = muted;
  if (muted) {
    stopCharm();
    stopBeijing();
    pauseIntro();
    prologueTrack?.pause();
    stopJazz();
    stopSound();
    stopStreet();
    stopVienna();
    stopCityMusic();
    for (const track of moscowTracks) track.muted = true;
  } else {
    prepareSound();
    for (const track of moscowTracks) track.muted = false;
    resumeMoscow();
  }
  if (callActive) setCallAtmosphere(true);
  return !muted;
}

const foreground = new Set<HTMLAudioElement>();

export function playAgentTheme() {
  if (muted) return;
  const track = new Audio("./sound/agent.mp3");
  foreground.add(track);
  track.onpause = () => foreground.delete(track);
  track.volume = 0.55;
  void track.play().catch(() => {});
  return track;
}

export function fadeSound(target: number, duration: number) {
  sceneVolume = target;
  if (!master || !context) return;
  const now = context.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(target, now + duration / 1000);
}

const trackGains = new WeakMap<HTMLAudioElement, GainNode>();
function music(file: string, volume: number) {
  prepareSound();
  const track = new Audio(`./sound/${file}.mp3`);
  track.loop = true;
  if (context && master) {
    const gain = context.createGain();
    gain.gain.value = volume;
    context.createMediaElementSource(track).connect(gain).connect(master);
    trackGains.set(track, gain);
  } else {
    track.volume = volume;
  }
  return track;
}

let streetTracks: HTMLAudioElement[] = [];

let intro: HTMLAudioElement | undefined;
let beijing: HTMLAudioElement | undefined;
const cityMusic: Record<string, HTMLAudioElement> = {};
let magazineTrack: HTMLAudioElement | undefined;
let fadeFrame = 0;
function setTrackLevel(track: HTMLAudioElement, value: number) {
  const gain = trackGains.get(track);
  if (gain) gain.gain.value = value;
  else track.volume = value;
}
function crossfadeMagazine(track: HTMLAudioElement, opening: boolean) {
  const city = cityMusic.pyongyang;
  cancelAnimationFrame(fadeFrame);
  const start = performance.now();
  const initial = trackGains.get(track)?.gain.value ?? track.volume;
  function fade(now: number) {
    const progress = Math.min(1, Math.max(0, (now - start) / 650));
    const level = initial + ((opening ? 0.55 : 0) - initial) * progress;
    setTrackLevel(track, level);
    if (city) setTrackLevel(city, 0.5 * (1 - level / 0.55 * 0.88));
    if (progress < 1) fadeFrame = requestAnimationFrame(fade);
    else if (!opening) {
      track.pause();
      magazineTrack = undefined;
    }
  }
  fadeFrame = requestAnimationFrame(fade);
}

export function playMagazine() {
  if (muted || magazineTrack) return;
  const track = music("korea", 0.55);
  magazineTrack = track;
  setTrackLevel(track, 0);
  void track.play().then(() => {
    if (magazineTrack === track && !track.paused) crossfadeMagazine(track, true);
  }).catch(() => {
    if (magazineTrack === track) stopMagazine(true);
  });
}

export function stopMagazine(immediate = false) {
  if (!magazineTrack) return;
  if (!immediate) return crossfadeMagazine(magazineTrack, false);
  cancelAnimationFrame(fadeFrame);
  magazineTrack.pause();
  magazineTrack = undefined;
  if (cityMusic.pyongyang) setTrackLevel(cityMusic.pyongyang, 0.5);
}

export function startCityMusic(id: "vienna" | "pyongyang") {
  if (muted) return;
  prepareSound();
  const track = cityMusic[id] ??= music(id, id === "vienna" ? 0.31 : 0.5);
  if (track.paused) void track.play().catch(() => {});
  if (id === "vienna" && context && master) startVienna(context, master);
}

export function stopCityMusic() {
  stopMagazine(true);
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

let prologueTrack: HTMLAudioElement | undefined;
export function prologueMusic(scene?: "january" | "phuket") {
  const previous = prologueTrack;
  if (previous) {
    const gain = trackGains.get(previous);
    if (gain && context) gain.gain.setTargetAtTime(0, context.currentTime, 0.15);
    window.setTimeout(() => previous.pause(), 850);
  }
  prologueTrack = undefined;
  if (!scene || muted) return;
  if (intro && context) trackGains.get(intro)?.gain.setTargetAtTime(0, context.currentTime, 0.15);
  const track = music(scene, 0);
  prologueTrack = track;
  if (context) trackGains.get(track)?.gain.setTargetAtTime(scene === "phuket" ? 0.38 : 0.32, context.currentTime, 0.35);
  void track.play().catch(() => {});
}

export function startIntro(volume = 0.48) {
  if (muted) return;
  prepareSound();
  if (!intro) {
    intro = music("moscow-intro", 0);
  }
  const gain = trackGains.get(intro);
  if (gain && context) {
    gain.gain.setTargetAtTime(volume, context.currentTime, 0.35);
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

export function startJazz(level = 0.72) {
  prepareSound();
  if (!context || muted || band) return;
  jazz ??= renderJazz(context);
  const source = context.createBufferSource();
  const volume = context.createGain();
  source.buffer = jazz;
  source.loop = true;
  source.connect(volume).connect(master!);
  volume.gain.setValueAtTime(0, context.currentTime);
  volume.gain.linearRampToValueAtTime(level, context.currentTime + 0.6);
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
let background: GainNode | undefined;
let callActive = false;
let interference: AudioBufferSourceNode | undefined;

// Filtered static with a slow pulse and short bursts of signal loss.
export function setCallAtmosphere(active: boolean) {
  callActive = active;
  if (!context || !background) return;
  const now = context.currentTime;
  background.gain.setTargetAtTime(active ? 0.12 : 1, now, 0.12);
  if (!active || muted) {
    interference?.stop();
    interference = undefined;
    return;
  }
  if (interference) return;
  const { sampleRate } = context;
  const buffer = context.createBuffer(1, sampleRate * 6, sampleRate);
  const samples = buffer.getChannelData(0);
  let rumble = 0;
  for (let i = 0; i < samples.length; i++) {
    const time = i / sampleRate;
    const noise = Math.random() - 0.5;
    rumble += 0.012 * (noise - rumble);
    const pulse = 0.6 + 0.4 * Math.cos(time * Math.PI);
    const crackle = Math.sin(time * Math.PI / 2) ** 60;
    samples[i] = rumble * pulse * 2.5 + noise * (0.009 + 0.06 * crackle);
  }
  interference = context.createBufferSource();
  interference.buffer = buffer;
  interference.loop = true;
  interference.connect(master!);
  interference.start();
}

let charm: AbortController | undefined;
const excerpts = new Map<string, AudioBuffer>();

export function stopCharm() {
  if (!charm) return;
  charm.abort();
  charm = undefined;
  if (!muted && !trailerPlaying && activeTracks >= 4) resumeMoscow();
}

export async function playCharm(file: string, seconds: number, button: HTMLButtonElement, offset = 0, loop = false) {
  if (muted || !context || !background || callActive) return;
  charm?.abort();
  prepareSound();
  const request = charm = new AbortController();
  moscowTracks[3]?.pause();
  button.classList.add("playing");
  request.signal.addEventListener("abort", () => button.classList.remove("playing"), { once: true });
  try {
    let buffer = excerpts.get(file);
    if (!buffer) {
      const response = await fetch(`./sound/${file}.mp3`, { signal: request.signal });
      buffer = await context.decodeAudioData(await response.arrayBuffer());
      excerpts.set(file, buffer);
    }
    if (request.signal.aborted) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.connect(gain).connect(master!);
    const now = context.currentTime;
    const duration = Math.min(seconds, buffer.duration - offset);
    gain.gain.setValueAtTime(0.68, now);
    if (loop) {
      source.loop = true;
      source.loopStart = offset;
      source.loopEnd = offset + duration;
    } else {
      gain.gain.setTargetAtTime(0, now + duration - 0.2, 0.05);
    }
    const stop = () => source.stop();
    request.signal.addEventListener("abort", stop, { once: true });
    source.onended = () => {
      request.signal.removeEventListener("abort", stop);
      if (charm === request) stopCharm();
    };
    source.start(now, offset, loop ? undefined : duration);
  } catch {
    if (charm === request) stopCharm();
  }
}
let snowfallGain: AudioParam | undefined;
let activeTracks = 0;
const snowfallFade = 3;
let snowfallTime = 0;
let snowfallStall = 0;

export function snowfallWalk(distance: number, speed: number, dt: number) {
  const track = moscowTracks[0];
  const duration = track?.duration || 41;
  const arrival = Math.min(duration - snowfallFade, 29);
  // Follow the recording while it advances. A failed or stalled track must
  // not hold the story at the same position indefinitely.
  if (track && track.currentTime > snowfallTime) {
    snowfallTime = track.currentTime;
    snowfallStall = 0;
  } else if (!track || track.error || (snowfallStall += dt) >= 1) {
    snowfallTime += dt;
  }
  const time = snowfallTime;
  if (track && time >= arrival && snowfallGain && context) {
    const now = context.currentTime;
    snowfallGain.setValueAtTime(snowfallGain.value, now);
    snowfallGain.linearRampToValueAtTime(0, now + Math.max(0, arrival + snowfallFade - time));
    snowfallGain = undefined;
  }
  const walk = distance / speed / 4;
  const departures = [0, 6.8, 20, arrival - walk];
  const leg = departures.filter((departure) => time >= departure).length - 1;
  const elapsed = time - departures[leg];
  const progress = (leg + Math.min(1, elapsed / walk)) / departures.length;
  const pauseLength = departures[leg + 1] - departures[leg] - walk;
  const stop = elapsed >= walk && pauseLength > 0 ? leg : -1;
  const pauseFraction = stop < 0 ? 0 : (elapsed - walk) / pauseLength;
  return { progress, stop, pauseFraction, finished: track?.ended || time >= arrival + snowfallFade };
}

let trailerPlaying = false;

export function trailerAudio() {
  trailerPlaying = true;
  prepareSound();
  stopCharm();
  for (const track of moscowTracks) track.pause();
  const score = new Audio("./sound/agent.mp3");
  foreground.add(score);
  score.loop = true;
  score.volume = 0.42;
  score.muted = muted;
  void score.play().catch(() => {});
  return {
    score,
    close() {
      foreground.delete(score);
      score.pause();
      stopSound();
      trailerPlaying = false;
      resumeMoscow();
    },
  };
}

function resumeMoscow() {
  if (trailerPlaying) return;
  const celebrating = activeTracks >= 3;
  if (celebrating) moscowTracks[0].pause();
  const firstTrack = activeTracks === 5 ? 2 : celebrating ? 1 : 0;
  const playingTracks = moscowTracks.slice(firstTrack, activeTracks);
  for (const track of playingTracks) {
    if (charm && track === moscowTracks[3]) continue;
    track.muted = muted;
    if (!track.ended && track.paused) void track.play().catch(() => {});
  }
}

// Bell onsets in seconds from the start of midnight.mp3.
const strikes = [0.21, 3.91, 7.42, 10.88, 14.28, 17.63, 20.97, 24.28, 27.61, 31, 34.38, 37.71];

export function midnightCount(elapsed: number) {
  const bells = moscowTracks[1];
  const time = bells && !bells.paused && !bells.error && bells.currentTime > 0 ? bells.currentTime : elapsed;
  return strikes.filter((onset) => onset <= time).length;
}

export function startMoscow(stage: number) {
  activeTracks = stage;
  prepareSound();
  if (!context) return;
  if (moscowTracks.length) return resumeMoscow();
  background = context.createGain();
  background.connect(master!);
  const tracks = [
    { name: "snowfall", volume: 0.456, loop: false },
    { name: "midnight", volume: 0.336, loop: false },
    { name: "bursts", volume: 0.256, loop: true },
    { name: "new-year", volume: 0.42, loop: true },
  ];
  for (const { name, volume, loop } of tracks) {
    const track = new Audio("./sound/" + name + ".mp3");
    track.preload = "auto";
    track.loop = loop;
    const gain = context.createGain();
    gain.gain.value = volume;
    if (name === "snowfall") snowfallGain = gain.gain;
    if (name === "new-year") {
      gain.gain.value = 0;
      track.addEventListener("playing", () => {
        const now = context!.currentTime;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(volume, now + 2);
      }, { once: true });
    }
    context.createMediaElementSource(track).connect(gain).connect(background);
    moscowTracks.push(track);
  }
  if (callActive) setCallAtmosphere(true);
  resumeMoscow();
}

export function stopMoscow() {
  setCallAtmosphere(false);
  stopCharm();
  background?.disconnect();
  background = undefined;
  for (const track of moscowTracks) {
    track.pause();
    track.removeAttribute("src");
    track.load();
  }
  moscowTracks.length = 0;
  snowfallGain = undefined;
  snowfallTime = snowfallStall = 0;
  activeTracks = 0;
}

export function playVienna(tramX: number, heroX: number, cafes: number[], paused: boolean) {
  if (!context || muted || context.state !== "running") return;
  const cafeDistance = Math.min(...cafes.map(x => Math.abs(x - heroX)));
  updateVienna(context, tramX - heroX, cafeDistance, paused);
}

let roomTracks: HTMLAudioElement[] = [];
let partyTrack: HTMLAudioElement | undefined;
let partying = false;

let godTrack: HTMLAudioElement | undefined;
export function startGodSound() {
  if (muted) return;
  godTrack ??= music("god", 0.35);
  void godTrack.play().catch(() => {});
}

export function stopGodSound() {
  godTrack?.pause();
}

export function startVasoSound() {
  if (muted) return;
  if (!roomTracks.length) roomTracks = [music("cafe", 0.22), music("bangkok-beat", 0.19)];
  if (partying) {
    if (partyTrack) partyTrack.muted = false;
    return;
  }
  for (const track of roomTracks) void track.play().catch(() => {});
}

export function stopVasoSound() {
  for (const track of roomTracks) track.pause();
  if (partyTrack) partyTrack.muted = true;
}

export function ringVasoBell() {
  for (const track of roomTracks) track.pause();
  playSound("shipBell");
}

export function vasoPartyPlaying() {
  return Boolean(partyTrack && !partyTrack.paused && !partyTrack.ended);
}

export function vasoParty(active: boolean) {
  partying = active;
  if (active) {
    for (const track of roomTracks) track.pause();
    // Optional local recording. The choreography also runs without it.
    partyTrack ??= music("macarena", 0.52);
    partyTrack.loop = false;
    partyTrack.muted = muted;
    partyTrack.currentTime = 0;
    void partyTrack.play().catch(() => {});
  } else {
    partyTrack?.pause();
    if (partyTrack) partyTrack.currentTime = 0;
    startVasoSound();
  }
}

export function startSurf(duration: number) {
  if (muted || !context || !master) return;
  const { sampleRate, currentTime } = context;
  const buffer = context.createBuffer(1, Math.ceil(sampleRate * duration), sampleRate);
  const samples = buffer.getChannelData(0);
  let swell = 0;
  for (let i = 0; i < samples.length; i++) {
    const time = i / sampleRate;
    const noise = Math.random() * 2 - 1;
    swell += 0.035 * (noise - swell);
    const wave = 0.5 + 0.5 * Math.sin(2.6 * time - 1);
    samples[i] = swell * 0.48 + noise * (0.018 + 0.065 * wave);
  }
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.connect(gain).connect(master);
  gain.gain.setValueAtTime(0, currentTime);
  gain.gain.linearRampToValueAtTime(0.35, currentTime + Math.min(0.7, duration / 2));
  gain.gain.setValueAtTime(0.35, currentTime + Math.max(duration - 1, duration / 2));
  gain.gain.linearRampToValueAtTime(0, currentTime + duration);
  source.start();
  return () => {
    gain.gain.setTargetAtTime(0, context!.currentTime, 0.025);
    source.stop(context!.currentTime + 0.15);
  };
}

let rooftopAmbience: HTMLAudioElement | undefined;
export function startTerraceSound() {
  if (muted) return;
  startJazz(0.27);
  rooftopAmbience ??= music("bangkok", 0.09);
  void rooftopAmbience.play().catch(() => {});
}
export function stopTerraceSound() {
  stopJazz();
  rooftopAmbience?.pause();
}
