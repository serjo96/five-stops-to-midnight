import { prologueMusic, startSurf } from "./wheel-sound";

const chapters = [
  {
    date: "2026",
    place: "Январь. Москва",
    lines: [
      "Что-то скучновато",
      "Надо сделать этот год понасыщеннее",
      "Интересно, чем меня удивит этот год?",
    ],
  },
  {
    date: "Февраль 2026",
    place: "Пхукет, Таиланд",
    lines: [
      "Море, пальмы, тепло. Красота!",
      "Ну… красиво, конечно",
      "Господи, как же здесь скучно",
      "",
      "Мне нужен мегаполис",
      "Ну нахер, я сваливаю",
    ],
  },
  { date: "Март 2026", place: "Москва", lines: [] },
];

const titleDuration = 3200;
const readingTime = (line: string) =>
  line ? Math.max(3000, line.length * 100) : 950;
const fadeDuration = 650;
const pause = 500;

export const introLines = [
  "Ну куда же без Патриков",
  "Неделя дома. Куда бы теперь?",
  "Вот теперь чувствуется цивилизация",
];

const canvas = document.createElement("canvas");
canvas.width = 480;
canvas.height = 270;
const ctx = canvas.getContext("2d")!;
const sin = Math.sin;
function rect(
  x: number,
  y: number,
  w: number,
  h: number,
  color: string | CanvasGradient,
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function gradient(top: number, bottom: number, ...colors: string[]) {
  const fill = ctx.createLinearGradient(0, top, 0, bottom);
  colors.forEach((color, i) =>
    fill.addColorStop(i / (colors.length - 1), color),
  );
  return fill;
}
function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// Room coordinates follow the 720 × 1280 reference. The landscape frame
// extends the walls on either side and crops the ceiling and foot of the bed.
function moscow(t: number) {
  const rand = random(26);
  const portrait = innerWidth < innerHeight;
  const scale = portrait ? 0.22 : 0.38;
  const centerY = portrait ? 640 : 670;
  ctx.save();
  ctx.translate(240, 135);
  ctx.scale(scale, scale);
  ctx.translate(-355, -centerY);
  rect(-400, 0, 1600, 1400, "#0b0c0e");
  rect(-400, 0, 610, 1400, "#050609");
  rect(210, 0, 990, 380, gradient(0, 380, "#0b0c0e", "#141416"));
  rect(210, 378, 288, 440, "#06070a");
  rect(217, 387, 270, 14, "#101114");
  rect(482, 413, 10, 385, gradient(413, 760, "#242d37", "#5a4c42"));

  const sky = ctx.createLinearGradient(0, 423, 0, 715);
  sky.addColorStop(0, "#6594c2");
  sky.addColorStop(0.52, "#a4c0d4");
  sky.addColorStop(0.72, "#f1d8b3");
  sky.addColorStop(0.9, "#ffab62");
  sky.addColorStop(1, "#f75538");
  rect(219, 423, 258, 383, sky);
  rect(219, 423, 258, 290, `rgba(255,151,94,${0.04 + 0.03 * sin(t)})`);

  // The taller block on the left and the two pairs of towers sit low on the horizon.
  for (let x = 219; x < 477; x += 7) {
    const top = 710 + Math.floor(rand() * 10);
    rect(x, top, 8, 793 - top, "#50404a");
  }
  for (const [x, y, width] of [
    [227, 694, 19],
    [266, 698, 25],
    [271, 684, 14],
    [356, 699, 7],
    [365, 699, 6],
    [374, 707, 5],
    [405, 701, 8],
    [419, 702, 7],
  ]) {
    rect(x, y, width, 742 - y, "#3b3541");
    rect(x, y, width, 3, "#e1a16b");
    rect(x + 2, y + 4, 3, 22, "#63505a");
  }
  for (const x of [409, 423]) rect(x, 697, 2, 5, "#ffcf8e");
  for (let x = 219; x < 477; x += 11) {
    const top = 724 + Math.floor(rand() * 15);
    rect(x, top, 12, 797 - top, "#23232c");
  }
  for (let i = 0; i < 170; i++) {
    const x = 220 + rand() * 255;
    const y = 721 + rand() * 66;
    const bright = sin(t * 2 + i * 37) > 0.87;
    rect(x, y, 3, 3, bright ? "#fff7c0" : "#c39775");
  }
  for (const y of [735, 752, 765]) {
    for (let x = 221; x < 476; x += 4) {
      const road = y + (x - 350) * (y === 735 ? -0.06 : 0.08);
      rect(x, road, 4, 4, "#4d4545");
      if (rand() > 0.36)
        rect(x, road, 3, 3, rand() > 0.5 ? "#fff0bc" : "#ffb363");
    }
  }

  // Narrow opening sash, horizontal rail and deep right reveal.
  rect(217, 418, 32, 15, "#050609");
  rect(243, 423, 26, 375, "#09090c");
  rect(219, 637, 32, 26, "#08090d");
  rect(219, 661, 32, 2, "#514236");
  rect(472, 423, 4, 375, "#0c0d13");
  rect(477, 423, 3, 375, "#73808a");
  rect(219, 792, 276, 18, "#08090c");

  // Chair back, arms and seat.
  for (let x = 218; x < 401; x += 2) {
    const y = 711 + Math.min(88, Math.pow(Math.abs(x - 241), 1.55) / 8);
    rect(x, y, 2, 858 - y, "#08090c");
    rect(x, y, 2, 3, "#1c1c22");
  }
  rect(388, 777, 109, 15, "#08090d");
  rect(447, 790, 8, 48, "#121219");
  rect(485, 790, 8, 48, "#131419");
  rect(231, 833, 103, 18, "#28282d");
  rect(330, 811, 67, 46, "#090a0d");

  // The tabletop catches the sky. The clear bottle is backlit against the city.
  for (let y = 841; y < 882; y += 2) {
    const half = Math.sqrt(1 - ((y - 861) / 21) ** 2) * 109;
    rect(
      488 - half,
      y,
      Math.round(half * 2),
      2,
      y < 865 ? "#969698" : "#32333b",
    );
  }
  rect(398, 764, 29, 92, "#242327");
  rect(404, 753, 17, 12, "#987967");
  rect(408, 745, 10, 9, "#101217");
  rect(400, 760, 22, 5, "#ddab79");
  rect(400, 765, 4, 83, "#716761");
  rect(421, 771, 4, 73, "#47434a");
  rect(398, 776, 29, 19, "#101116");
  rect(404, 780, 16, 3, "#46444a");
  for (let y = 799; y < 850; y += 8) {
    rect(402, y, 19, 3, "#625f63");
    rect(406 + rand() * 10, y, 6, 3, "#c6b8a5");
  }
  rect(397, 853, 31, 10, "#0a0b0f");
  rect(468, 836, 19, 34, "#0c0d10");
  rect(472, 830, 11, 7, "#272932");
  rect(492, 815, 93, 60, "#101115");
  rect(504, 813, 67, 3, "#25252a");
  rect(439, 861, 31, 9, "#0a0b0c");

  // The blanket rises from the lower left and folds across the foreground.
  for (let x = -400; x < 1200; x += 2) {
    const fold = Math.max(0, x - 100);
    const y = 790 + Math.min(97, (fold * fold) / 970) + 6 * sin(x / 38);
    rect(x, y, 2, 1400 - y, "#050608");
    rect(x, y, 2, 4, "#17181e");
    if (x < 450) {
      const ridge = y + 23 + fold * 0.32;
      rect(x, ridge, 2, 6, "#101116");
      rect(x, ridge + 7, 2, 11, "#090a0e");
    }
  }
  ctx.restore();
}

const dayDuration = 1800;
const beachShots = [
  { title: "День первый", file: "phuket-day-1" },
  { title: "День третий", file: "phuket-day-3" },
  { title: "День седьмой", file: "phuket-day-7" },
];

export function playPrologue() {
  const dialog = document.createElement("dialog");
  dialog.id = "prologue";
  dialog.innerHTML =
    '<div><strong></strong><span></span></div><button class="intro" hidden title="Следующая реплика"></button><button>Пропустить</button>';
  const stills = beachShots.map(({ file }) => {
    const image = new Image();
    image.src = "./art/" + file + ".webp";
    image.className = "beach-still";
    image.alt = "";
    image.hidden = true;
    return image;
  });
  canvas.style.visibility = "visible";
  dialog.prepend(canvas, ...stills);
  document.body.append(dialog);
  const title = dialog.querySelector("div")!;
  const date = dialog.querySelector("strong")!;
  const place = dialog.querySelector("span")!;
  const [speech, skip] = dialog.querySelectorAll("button");
  let index = 0;
  let start = performance.now();
  let lineIndex = 0;
  let lineUntil = start + titleDuration;
  let dayStart = 0;
  let end = 0;
  let frame = 0;
  let stopSurf: (() => void) | undefined;
  return new Promise<void>((resolve) => {
    function finish() {
      prologueMusic();
      cancelAnimationFrame(frame);
      stopSurf?.();
      dialog.close();
      dialog.remove();
      resolve();
    }
    function nextLine(now: number) {
      if (index === 1 && lineIndex < beachShots.length && !dayStart) {
        dayStart = now;
        speech.hidden = true;
        lineUntil = now + dayDuration;
        return;
      }
      dayStart = 0;
      const line = chapters[index].lines[lineIndex++];
      speech.hidden = !line;
      if (line !== undefined) {
        const name = document.createElement("b");
        name.textContent = "Даша";
        speech.replaceChildren(name, line);
        lineUntil = now + readingTime(line);
      } else {
        end = now + pause + fadeDuration;
      }
    }
    dialog.onclick = (event) => {
      if (event.target !== skip && !(event.target instanceof Element && event.target.closest(".modal-sound")) && !speech.hidden) nextLine(performance.now());
    };
    skip.onclick = finish;
    dialog.oncancel = (event) => {
      event.preventDefault();
      finish();
    };
    dialog.showModal();
    prologueMusic("january");
    function render(now: number) {
      if (end && now >= end) {
        stopSurf?.();
        stopSurf = undefined;
        index++;
        canvas.style.visibility = index === 1 ? "hidden" : "visible";
        if (index === 1) prologueMusic("phuket");
        if (index === 2) prologueMusic();
        start = now;
        lineIndex = 0;
        lineUntil = now + titleDuration;
        end = index === 2 ? now + titleDuration : 0;
      }
      const chapter = chapters[index];
      if (!chapter) {
        document.body.animate([{ opacity: 0 }, { opacity: 1 }], 550);
        return finish();
      }
      if (index === 1 && !stopSurf) {
        const totalReadingTime = chapter.lines.reduce(
          (total, line) => total + readingTime(line),
          0,
        );
        stopSurf = startSurf(
          (titleDuration +
            dayDuration * beachShots.length +
            totalReadingTime +
            pause +
            fadeDuration) /
            1000,
        );
      }
      if (!end && now >= lineUntil) nextLine(now);
      const elapsed = now - start;
      const remaining = end ? end - now : Infinity;
      const t = elapsed / 1000;
      const zoom = 1 + (0.035 * Math.min(elapsed, 12000)) / 12000;
      ctx.setTransform(zoom, 0, 0, zoom, 240 * (1 - zoom), 135 * (1 - zoom));
      if (index === 0) moscow(t);
      const shot = Math.min(beachShots.length - 1, lineIndex - 1);
      ctx.resetTransform();
      const fade = Math.min(
        1,
        elapsed / fadeDuration,
        remaining / fadeDuration,
      );
      rect(0, 0, 480, 270, `rgba(6,8,18,${index === 2 ? 1 : 1 - fade})`);
      stills.forEach((image, i) => {
        image.hidden = index !== 1 || Boolean(dayStart) || i !== shot;
        if (!image.hidden) image.style.opacity = String(fade);
      });
      const caption =
        index === 1 && dayStart ? beachShots[lineIndex].title : chapter.date;
      if (date.textContent !== caption) {
        date.textContent = caption;
        place.textContent = chapter.place;
      }
      title.style.opacity = String(
        index === 1
          ? dayStart
            ? Math.min(1, (now - dayStart) / 300, (lineUntil - now) / 300)
            : lineIndex
              ? 0
              : fade
          : Math.max(0, Math.min(fade, (titleDuration - elapsed) / 500)),
      );
      place.style.opacity = String(
        index === 1 && (lineIndex || dayStart)
          ? 0
          : Math.max(
              0,
              Math.min(1, (elapsed - (index === 0 ? 1450 : 550)) / 600),
            ),
      );
      title.style.top =
        index === 0 ? (innerWidth < innerHeight ? "83%" : "87%") : "50%";
      frame = requestAnimationFrame(render);
    }
    render(start);
  });
}
