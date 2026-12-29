// A quiet 16-bar swing arrangement. Notes are MIDI pitches, with the
// piano voicings above a walking bass and a sparse reed melody.
const changes = [
  [[41, 48, 50, 51], [57, 60, 64, 67]],
  [[40, 43, 46, 49], [55, 58, 62, 65]],
  [[38, 45, 48, 42], [53, 57, 60, 64]],
  [[43, 47, 50, 44], [53, 59, 62, 64]],
  [[45, 48, 52, 51], [55, 60, 64, 71]],
  [[38, 42, 45, 44], [54, 60, 64, 69]],
  [[43, 46, 50, 47], [53, 58, 62, 69]],
  [[36, 43, 46, 40], [52, 58, 62, 69]],
  [[41, 45, 48, 50], [57, 60, 64, 69]],
  [[39, 43, 46, 45], [55, 58, 62, 65]],
  [[44, 48, 51, 49], [55, 60, 63, 70]],
  [[37, 41, 44, 39], [53, 59, 63, 68]],
  [[40, 43, 46, 44], [55, 58, 62, 65]],
  [[45, 49, 52, 39], [55, 61, 65, 70]],
  [[38, 41, 45, 47], [53, 57, 60, 64]],
  [[36, 40, 43, 46], [52, 58, 62, 69]],
];
const phrases = [
  [0.67, 69, 1, 72, 2.67, 76, 3.67, 74],
  [0, 70, 2, 67], [1.67, 65, 2, 69, 3, 72],
  [0, 71, 1.67, 69, 2, 67], [], [0.67, 66, 1, 69, 2, 72, 3.67, 74],
  [0, 70, 2.67, 69], [0, 67, 1, 64, 2.67, 60],
  [1, 64, 1.67, 67, 2, 69], [0, 70, 2, 74, 3.67, 77],
  [0, 75, 1.67, 72, 2, 67], [0.67, 68, 2, 65], [],
  [0.67, 67, 1, 70, 2.67, 73], [0, 72, 1, 69, 2.67, 65],
  [0, 64, 2, 62, 3, 60],
];

export function renderJazz(audio: AudioContext) {
  const beat = 60 / 96;
  const rate = audio.sampleRate;
  const buffer = audio.createBuffer(1, rate * beat * 4 * changes.length, rate);
  const samples = buffer.getChannelData(0);
  function note(start: number, pitch: number, kind: "bass" | "piano" | "reed") {
    const frequency = 440 * 2 ** ((pitch - 69) / 12);
    const length = kind === "reed" ? 0.55 : kind === "bass" ? 0.62 : 1.2;
    const offset = Math.round(start * rate);
    for (let i = 0; i < length * rate; i++) {
      const t = i / rate;
      const phase = 2 * Math.PI * frequency * t;
      const envelope = Math.min(1, t / 0.012, (length - t) / 0.07);
      let value;
      if (kind === "bass") {
        value = 0.12 * Math.exp(-5 * t) * (Math.sin(phase) + 0.4 * Math.sin(phase * 2));
      } else if (kind === "piano") {
        value = 0.028 * Math.exp(-3 * t) * (Math.sin(phase) + 0.32 * Math.sin(phase * 2.003));
      } else {
        const vibrato = phase + 0.14 * Math.sin(32 * t);
        value = 0.044 * Math.min(1, t / 0.08) * (Math.sin(vibrato) + 0.3 * Math.sin(2 * vibrato) + 0.14 * Math.sin(3 * vibrato));
      }
      samples[(offset + i) % samples.length] += envelope * value;
    }
  }
  changes.forEach(([bass, chords], bar) => {
    const at = (position: number) => (bar * 4 + position) * beat;
    bass.forEach((pitch, i) => note(at(i), pitch, "bass"));
    for (const position of [bar % 2 ? 0.67 : 0, 2.67]) {
      chords.forEach((pitch, i) => note(at(position) + i * 0.009, pitch, "piano"));
    }
    const phrase = phrases[bar];
    for (let i = 0; i < phrase.length; i += 2) note(at(phrase[i]), phrase[i + 1], "reed");
    for (const position of [0, 1, 1.67, 2, 3, 3.67]) {
      const offset = Math.round(at(position) * rate);
      const accent = position === 1 || position === 3;
      for (let i = 0; i < rate * 0.18; i++) {
        samples[offset + i] += (Math.random() - 0.5) * (accent ? 0.044 : 0.016) * Math.exp(-i / rate * 24);
      }
    }
  });
  return buffer;
}
