let cafe: HTMLAudioElement | undefined;
let tram: HTMLAudioElement | undefined;
let cafeGain: GainNode;
let tramGain: GainNode;
let pan: StereoPannerNode;
let previousDistance = Infinity;
let played = false;

export function stopVienna() {
  cafe?.pause();
  tram?.pause();
}

export function resetVienna() {
  stopVienna();
  previousDistance = Infinity;
  played = false;
  if (tram) tram.currentTime = 0;
}

export function startVienna(audio: AudioContext, destination: AudioNode) {
  if (!cafe || !tram) {
    cafe = new Audio("./sound/cafe.mp3");
    cafe.loop = true;
    cafeGain = audio.createGain();
    cafeGain.gain.value = 0;
    audio.createMediaElementSource(cafe).connect(cafeGain).connect(destination);

    tram = new Audio("./sound/tram.mp3");
    tram.preload = "auto";
    tramGain = audio.createGain();
    pan = audio.createStereoPanner();
    audio.createMediaElementSource(tram).connect(tramGain).connect(pan).connect(destination);
  }
  if (cafe.paused) void cafe.play().catch(() => {});
}

export function updateVienna(
  audio: AudioContext,
  distance: number,
  cafeDistance: number,
  paused: boolean,
) {
  if (!tram || !cafe) return;
  const now = audio.currentTime;
  const level = Math.max(0, 1 - cafeDistance / 205);
  cafeGain.gain.setTargetAtTime(level * 0.504, now, 0.15);
  if (paused) {
    tram.pause();
    return;
  }

  // The first bell is 2.3 seconds into the trimmed recording.
  const proximity = Math.max(0, 1 - Math.abs(distance) / 230);
  if (Math.abs(distance) > 245 || distance > previousDistance + 500) {
    played = false;
    tram.pause();
  }
  const approaching = distance < previousDistance;
  previousDistance = distance;
  if (!played && approaching && distance <= 120 && distance > -55) {
    played = true;
    tram.currentTime = Math.max(0, (120 - distance) / 38);
  }
  if (!played || tram.ended) return;
  pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, distance / 160)), now, 0.08);
  tramGain.gain.setTargetAtTime(proximity * 0.92, now, 0.08);
  if (tram.paused) void tram.play().catch(() => {});
}
export const viennaThoughts: Record<string, string[]> = {
  "Трамвай": ["В «Перед рассветом» Линклейтер даёт героям просто идти. Я бы тоже оставила в кадре этот трамвай, пока он не скроется за углом."],
  "Собор Святого Стефана": ["Какой узор на крыше! Издалека кажется, будто кто-то расстелил там огромный ковёр."],
  "Старый фасад": ["После «Амадея» я смотрю на эти окна и слышу в голове Моцарта. Интересно, из какого окна сейчас польётся музыка?"],
  "Летняя терраса": ["Вот бы сесть здесь с альбомом и зарисовать, как солнце отражается в окнах напротив."],
  "Прохожая": ["Интересно, куда она так спешит? А я сегодня сверну туда, где красивее свет."],
};
