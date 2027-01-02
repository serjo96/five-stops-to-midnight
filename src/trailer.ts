import { trailerArt } from "./trailer-art";
import { playSound, trailerAudio } from "./wheel-sound";
import "./trailer.css";

const locations = [
  {
    at: 5,
    place: "Рио-де-Жанейро, Бразилия",
    lines: [
      [2.2, "Даша: А мы точно туда едем?"],
      [4.5, "Торетто: Семья."],
      [6, ""],
    ],
  },
  {
    at: 14,
    place: "Дубай, ОАЭ",
    lines: [
      [1.7, "Даша: А поспокойнее приключений у тебя нет?"],
      [5, ""],
    ],
  },
  {
    at: 21,
    place: "Мальдивы",
    lines: [
      [5.3, "Даша: Интересно, а акула кошерная?"],
      [7.8, "Сергей: Даш, давай в этот раз без дегустации."],
    ],
  },
  {
    at: 32,
    place: "Гонконг",
    lines: [
      [5.6, "Сергей: Ну что, всё ещё деревня?"],
      [8.2, "Даша: Ладно. Почти Москва."],
    ],
  },
  {
    at: 43,
    place: "Токио, Япония",
    lines: [
      [2.2, "Даша: А теперь я тебе покажу город."],
      [5, ""],
    ],
  },
] as const;
const finale = 52;
const titles = [
  [0, "2027 год"],
  [1.5, "Они думали, что прошлый год был насыщенным…"],
  [3.85, "Они ошибались"],
  [finale, "Новые страны"],
  [finale + 1.3, "Новые моральные дилеммы"],
  [finale + 2.9, "Ещё более сомнительные решения"],
] as const;
const cues = [
  [3.85, "impact", 1],
  [7, "rewind", 0.56],
  [11, "impact", 0.58],
  [19, "impact", 0.58],
  [26, "glass", 0.32],
  [48, "shaker", 0.7],
  [finale, "impact", 0.9],
  [finale + 4.9, "impact", 1],
] as const;

export function createTrailer(
  dialog: HTMLDialogElement,
  returnFocus: () => void,
) {
  const el = <T extends HTMLElement>(selector: string) =>
    dialog.querySelector<T>(selector)!;
  const frame = el(".trailer-frame"),
    card = el(".trailer-card"),
    place = el(".trailer-place");
  const line = el(".trailer-line"),
    ending = el(".trailer-ending"),
    credits = el(".trailer-credits");
  const skip = el<HTMLButtonElement>(".trailer-skip"),
    back = el<HTMLButtonElement>(".trailer-back");
  const viewport = el(".credits-window");
  const roll = el(".credits-roll");
  const controls = el(".credits-controls");
  const farewell = el(".credits-farewell");
  const fast = el<HTMLButtonElement>(".credits-fast");

  const canvas = el<HTMLCanvasElement>("canvas");
  const art = trailerArt(canvas);
  canvas.width = 960;
  canvas.height = 540;
  let audio: ReturnType<typeof trailerAudio> | undefined;
  let animation = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function setText(node: HTMLElement, text: string) {
    if (node.textContent !== text) node.textContent = text;
  }
  function stop() {
    cancelAnimationFrame(animation);
    audio?.close();
    audio = undefined;
  }
  function showCredits() {
    cancelAnimationFrame(animation);
    frame.hidden = card.hidden = ending.hidden = skip.hidden = true;
    credits.hidden = false;
    controls.hidden = viewport.hidden = false;
    farewell.hidden = true;
    fast.setAttribute("aria-pressed", "false");
    fast.textContent = "Ускорить";
    fast.focus();
    const duration = 38000;
    let elapsed = 0;
    let previous = performance.now();

    function scroll(now: number) {
      const speed = fast.getAttribute("aria-pressed") === "true" ? 4 : 1;
      elapsed += Math.max(0, now - previous) * speed;
      previous = now;
      const progress = Math.min(1, elapsed / duration);
      const start = viewport.clientHeight * 0.22;
      roll.style.transform = `translateY(${start - progress * (roll.offsetHeight + start)}px)`;
      if (audio) audio.score.volume = 0.42 * Math.min(1, (1 - progress) * 15);
      if (progress === 1) {
        finishCredits();
        return;
      }
      animation = requestAnimationFrame(scroll);
    }
    scroll(previous);
  }

  function finishCredits() {
    cancelAnimationFrame(animation);
    audio?.score.pause();
    controls.hidden = viewport.hidden = true;
    farewell.hidden = false;
    if (controls.contains(document.activeElement) || document.activeElement === document.body) {
      back.focus();
    }
  }

  fast.onclick = () => {
    const accelerated = fast.getAttribute("aria-pressed") !== "true";
    fast.setAttribute("aria-pressed", String(accelerated));
    fast.textContent = accelerated ? "Обычная скорость" : "Ускорить";
  };
  el(".credits-skip").onclick = finishCredits;

  function play() {
    stop();
    art.load();

    if (!dialog.open) dialog.showModal();
    credits.hidden = true;
    skip.hidden = false;
    skip.focus();
    audio = trailerAudio();
    let start = performance.now();
    let cue = 0;
    function paint(now: number) {
      let t = (now - start) / 1000;
      if (t >= 5 && art.failed()) {
        card.hidden = false;
        setText(card, "Не удалось загрузить кадры трейлера.");
        return;
      }
      if (t >= 5 && !art.ready()) {
        start = now - 5000;
        t = 4.99;
      }
      while (cue < cues.length && t >= cues[cue][0]) {
        const [at, effect, volume] = cues[cue++];
        if (t - at < 0.3) playSound(effect, volume);
      }
      const inCity = t >= 5 && t < finale;
      frame.hidden = !inCity;
      ending.hidden = t < finale + 4.9;
      card.hidden = inCity || !ending.hidden;

      if (inCity) {
        let index = 0;
        while (index + 1 < locations.length && t >= locations[index + 1].at)
          index++;
        const shot = locations[index],
          elapsed = t - shot.at;
        setText(place, elapsed < 1.8 ? shot.place : "");
        let caption = "";
        for (const [at, text] of shot.lines) if (elapsed >= at) caption = text;
        setText(line, caption);
        art.draw(index, elapsed, reduced.matches);
      } else if (!card.hidden) {
        let title: string = "";
        for (const [at, text] of titles) if (t >= at) title = text;
        setText(card, title);
        card.style.opacity = String(Math.min(1, t * 1.6));
      }
      if (t < finale + 8.3) animation = requestAnimationFrame(paint);
      else showCredits();
    }
    paint(start);
  }
  skip.onclick = showCredits;
  back.onclick = () => dialog.close();
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    if (credits.hidden) showCredits();
    else if (!viewport.hidden) finishCredits();
  });
  dialog.addEventListener("close", () => {
    stop();
    returnFocus();
  });
  return play;
}
