import { beijingAnchors, drawPedestrianPose, stride } from "./pedestrian";

export const fireflyFarewell = [
  "Надеюсь, тебе понравилась богемная жизнь Бангкока",
  "А завтра покажу тебе совсем другой Бангкок",
];
export const chinatownWelcome = [
  "А теперь покажу тебе другой Бангкок.",
  "Вот он, Чайнатаун. Неон и узкие улочки…",
  "За этой неприметной дверью…",
  "…один из самых атмосферных баров города.",
  "И, конечно, роскошные места для роскошных людей.",
];
export const godArrival = [
  "А вот мы и пришли к нашей первой точке.",
  "Я думаю, этот бар мог бы быть для тебя баром для аперитива.",
  "Думаю, этот барчик тебе очень понравился бы.",
  "Ну, давай посмотрим. Проверим!",
];
export const restaurantArrival = ["Вот мы и пришли. Поднимемся?"];
export const liftLines = [
  ["Даша", "Какой-то очень тесный лифт"],
  ["Сергей", "Кхм, да, очень плотный контакт..."],
];
export const terraceLines = [
  ["Сергей", "Ну что, Бангкок тебя удивил?"],
  ["Даша", "Да. Как будто в разных городах побывала."],
  ["Сергей", "Значит, экскурсия удалась"],
  ["Даша", "А вообще в Бангкоке познавательно"],
];

export const godEntrance = { x: 1190, bottom: 340, height: 115, width: 174 };
export const restaurant = { x: 1515, bottom: 355, height: 298 };
export function drawChinatown(
  g: CanvasRenderingContext2D,
  art: {
    "god-facade": HTMLImageElement;
    yaowarat: HTMLImageElement;
    "yaowarat-terrace": HTMLImageElement;
    walk: HTMLImageElement;
    "tuk-red": HTMLImageElement;
    "tuk-blue": HTMLImageElement;
    cars: HTMLImageElement;
  },
  width: number,
  left: number,
  time: number,
  highlighted: "god" | "restaurant" | undefined,
) {
  g.drawImage(art.yaowarat, -left, 0, 1680, 450);
  g.save();
  if (highlighted === "god") g.filter = "drop-shadow(0 0 3px #ffdc91)";
  g.drawImage(
    art["god-facade"],
    godEntrance.x - godEntrance.width / 2 - left,
    godEntrance.bottom - godEntrance.height,
    godEntrance.width,
    godEntrance.height,
  );
  g.restore();
  const facade = art["yaowarat-terrace"];
  const w = (restaurant.height * facade.width) / facade.height;
  g.save();
  if (highlighted === "restaurant") g.filter = "drop-shadow(0 0 3px #ffdc91)";
  g.drawImage(
    facade,
    restaurant.x - left - w / 2,
    restaurant.bottom - restaurant.height,
    w,
    restaurant.height,
  );
  g.restore();
  for (const [i, origin] of [
    20, 88, 165, 250, 379, 495, 690, 925, 1215,
  ].entries()) {
    const travel = time * (10 + (i % 4)) + i * 37;
    const progress = travel % 220;
    const x = origin + Math.min(progress, 220 - progress) - left;
    if (x < -30 || x > width + 30) continue;
    const phase = stride(travel, 42);
    const row = i % 2;
    const pose = Math.floor(phase / 2);
    g.save();
    g.translate(x, 352 + (i % 3));
    if (progress > 110) g.scale(-1, 1);
    drawPedestrianPose(
      g,
      art.walk,
      3,
      row,
      pose,
      42,
      beijingAnchors[row][pose],
      phase,
    );
    g.restore();
  }
  // Wrap traffic only once the entire vehicle has cleared the street.
  for (const side of [-1, 1]) {
    const travel = time * side * 52;
    for (let i = 0; i < 7; i++) {
      const span = 1680 + 100;
      const x = (travel + (i * span) / 7 + 105 * side) % span;
      const screenX = ((x + span) % span) - 50 - left;
      if (screenX < -40 || screenX > width + 40) continue;
      const y = side === 1 ? 391 : 367;
      g.save();
      g.translate(screenX, y);
      g.scale(side, 1);
      if (i === 0 || i === 3) {
        g.drawImage(
          side === 1 ? art["tuk-blue"] : art["tuk-red"],
          -38,
          -38,
          76,
          38,
        );
      } else {
        const frame = (i + (side === 1 ? 0 : 3)) % 6;
        g.drawImage(
          art.cars,
          (frame % 3) * 400,
          Math.floor(frame / 3) * 202,
          400,
          202,
          -40,
          -40,
          80,
          40,
        );
      }
      g.restore();
    }
  }
}

export async function playRestaurant(
  room: HTMLDialogElement,
  reveal: () => Promise<void>,
  onTerrace: () => void,
) {
  const [
    kitchen,
    roof,
    dasha,
    dashaLook,
    sergey,
    sergeyHead,
    dashaWalk,
    sergeyWalk,
    ...staff
  ] = await Promise.all(
    [
      "lift-kitchens.webp",
      "rooftop-memory.webp",
      "lift-dasha.webp",
      "lift-dasha-look.webp",
      "lift-sergey.webp",
      "lift-sergey-head.webp",
      "summer.png",
      "companion-walk.webp",
      "lift-waiter-1.webp",
      "lift-waiter-2.webp",
      "lift-waiter-3.webp",
      "lift-waiter-4.webp",
    ].map(async (file) => {
      const image = new Image();
      image.src = "./art/" + file;
      await image.decode();
      return image;
    }),
  );
  const canvas = room.querySelector("canvas")!;
  const g = canvas.getContext("2d")!;
  const caption = room.querySelector<HTMLButtonElement>(".restaurant-caption")!;
  const name = caption.querySelector("strong")!;
  const words = caption.querySelector("span")!;
  let seated = false,
    page = 0,
    age = 0,
    previous = performance.now();
  let closing = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function say([speaker, text]: string[]) {
    if (words.textContent === text) return;
    name.textContent = speaker;
    words.textContent = text;
  }
  room.oncancel = (event) => event.preventDefault();
  room.classList.remove("on-terrace");
  caption.style.removeProperty("top");
  caption.style.removeProperty("left");
  room.style.opacity = "0";
  canvas.setAttribute("aria-label", "Сергей и Даша в стеклянном лифте");
  room.showModal();
  caption.disabled = true;
  caption.hidden = false;
  room.focus();
  function rider(
    body: HTMLImageElement,
    look: HTMLImageElement | null,
    x: number,
    y: number,
    height: number,
    turn: number,
    neck: number,
  ) {
    g.save();
    g.translate(x, y - height);
    g.scale(height / 300, height / 300);
    // Both expressions share the same neck anchor and planted feet.
    g.drawImage(
      body,
      0,
      neck,
      body.width,
      300 - neck,
      -body.width / 2,
      neck,
      body.width,
      300 - neck,
    );
    if (!look) {
      // The portrait pivots at the jaw, with the collar and neck fixed.
      g.translate(3, neck);
      g.rotate(-0.17 * turn);
      g.drawImage(sergeyHead, -27, -neck);
      g.restore();
      return;
    }
    const face = turn > 0.5 ? look : body;
    g.translate(0, neck);
    g.rotate(0.07 * (turn - (face === look ? 1 : 0)));
    g.drawImage(
      face,
      0,
      0,
      face.width,
      neck + 2,
      -face.width / 2,
      -neck,
      face.width,
      neck + 2,
    );
    g.restore();
  }
  function elevator(w: number, h: number) {
    g.imageSmoothingEnabled = false;
    const scale = Math.min(w / 292, h / 286);
    g.save();
    g.translate(w / 2, h * 0.48);
    g.scale(scale, scale);
    const vw = w / scale,
      vh = h / scale;
    const floor = Math.min(1, age / 6.4);
    const eased = floor * floor * (3 - 2 * floor);
    const kh = vh + 360;
    const top = -vh * 0.48 - 360 * (1 - eased);
    const storey = kh / 3;
    // Match the painted waiters to their floor, including during a resize.
    const span = kh * 0.333;
    const waiterHeight = kh * 0.16;
    function walker(x: number, y: number, dir: number, phase: number) {
      const frame = Math.floor(phase * 6) % 4;
      g.save();
      g.translate(x, y);
      g.scale(dir, 1);
      const sprite = staff[frame];
      const width = (waiterHeight * sprite.width) / sprite.height;
      g.drawImage(sprite, -width / 2, -waiterHeight, width, waiterHeight);
      g.restore();
    }
    g.fillStyle = "#181119";
    g.fillRect(-vw / 2, -vh, vw, 2 * vh);
    for (const side of [-1, 1]) {
      g.save();
      g.scale(side, 1);
      g.drawImage(
        kitchen,
        side === 1 ? 334 : 0,
        0,
        333,
        1000,
        62,
        top,
        span,
        kh,
      );
      g.beginPath();
      g.rect(62, top, span, kh);
      g.clip();
      for (const [i, level] of [0.305, 0.616].entries()) {
        const progress = (age * 0.12 + i * 0.31 + (side > 0 ? 0.45 : 0)) % 1;
        const dir = i === 0 ? 1 : -1;
        const distance = span + waiterHeight;
        const x =
          62 +
          (dir > 0 ? progress : 1 - progress) * distance -
          waiterHeight / 2;
        walker(x, top + kh * level, dir, age + i);
      }
      g.restore();
    }
    g.fillStyle = "#17121f55";
    g.fillRect(-vw / 2, -vh, vw, 2 * vh);
    // Each flight and its walkers share the same moving floor coordinates.
    g.fillStyle = "#2e2224";
    g.fillRect(-62, top, 124, kh);
    for (let i = 0; i < 3; i++) {
      const base = top + (i + 1) * storey;
      const dir = i % 2 ? -1 : 1;
      const rise = storey - 24;
      g.save();
      g.translate(0, base);
      g.scale(dir, 1);
      for (let step = 0; step < 16; step++) {
        const x = -56 + step * 7,
          y = (-step * rise) / 16;
        g.fillStyle = "#5b3931";
        g.fillRect(x, y, 8, rise / 16 + 3);
        g.fillStyle = "#e4a66c";
        g.fillRect(x, y, 8, 2);
      }
      g.fillStyle = "#9a6b4d";
      g.fillRect(-62, 0, 124, 5);
      const p = (age * 0.13 + i * 0.31) % 1;
      if (p > 0.1 && p < 0.9) {
        g.globalAlpha = Math.min(1, (p - 0.1) * 10, (0.9 - p) * 10);
        walker(-56 + p * 112, (-Math.floor(p * 16) * rise) / 16, 1, age + i);
      }
      g.globalAlpha = 1;
      g.strokeStyle = "#b88458";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-56, -30);
      g.lineTo(56, -rise - 30);
      for (let j = 0; j <= 8; j++) {
        g.moveTo(-56 + j * 14, (-rise * j) / 8);
        g.lineTo(-56 + j * 14, (-rise * j) / 8 - 30);
      }
      g.stroke();
      g.restore();
    }
    g.fillStyle = "#bfebda1c";
    g.fillRect(-62, -117, 124, 217);
    g.fillStyle = "#a48669";
    for (const y of [-118, 35, 99]) g.fillRect(-65, y, 130, 4);
    for (const x of [-66, 62]) g.fillRect(x, -118, 4, 221);
    const ease = (start: number, duration: number) => {
      const t = Math.min(1, Math.max(0, (age - start) / duration));
      return t * t * (3 - 2 * t);
    };
    const glance = (start: number, end: number) =>
      reduced ? 0 : ease(start, 0.55) - ease(end, 0.65);
    const open = ease(6.65, 0.7);
    // The landing meets the cabin at the sill and extends toward the viewer.
    if (open > 0) {
      g.fillStyle = "#3f2c29";
      g.fillRect(-vw / 2, 103, vw, vh);
      g.fillStyle = "#634337";
      for (const y of [112, 135, 169]) g.fillRect(-vw / 2, y, vw, 1);
      g.fillStyle = "#c39161";
      g.fillRect(-62, 101, 124, 3);
    }
    function stepOut(woman: boolean, start: number) {
      const progress = reduced ? 0 : ease(start, 0.68);
      const x = (woman ? -19 : 17) - 58 * progress;
      const y = woman ? 97 + 35 * progress : 96 + 28 * progress;
      const height = (woman ? 144 : 157) * (1 + 0.09 * progress);
      const frame = progress ? 1 + (Math.floor((age - start) * 9) % 7) : 0;
      const scale = height / (woman ? 200 : 297);
      // Follow the planted shoe, including the mirrored steps on the left.
      const contact = woman
        ? [0, 14, 24, -35, -16, 4, 34, -33]
        : [0, 22, 3, 18, 28, -24, 6, 0];
      g.fillStyle = "#160e14a8";
      g.beginPath();
      g.ellipse(
        x + contact[frame] * scale,
        y + 1,
        progress ? 12 : 18,
        3,
        0,
        0,
        Math.PI * 2,
      );
      g.fill();
      if (!progress) {
        if (woman) rider(dasha, dashaLook, x, y, height, glance(1.15, 4.7), 60);
        else rider(sergey, null, x, y, height, glance(2.8, 5.6), 46);
        return;
      }
      const sheet = woman ? dashaWalk : sergeyWalk;
      const size = sheet.width / 4;
      const sole = woman
        ? [209, 209, 209, 207, 209, 209, 208, 208][frame]
        : [304, 304, 304, 303, 305, 304, 304, 303][frame];
      g.save();
      g.translate(x, y);
      g.scale(-scale, scale);
      g.drawImage(
        sheet,
        (frame % 4) * size,
        Math.floor(frame / 4) * size,
        size,
        size,
        -size / 2,
        -sole,
        size,
        size,
      );
      g.restore();
    }
    stepOut(false, 7.52);
    stepOut(true, 7.14);
    for (const side of [-1, 1]) {
      g.save();
      g.scale(side, 1);
      g.fillStyle = "#cbf3ec15";
      g.fillRect(62 * open, -114, 62 * (1 - open), 212);
      g.fillStyle = "#e2f3da83";
      g.fillRect(62 * open, -114, 1.5, 212);
      g.restore();
    }
    g.restore();
  }
  await new Promise<void>((resolve) => {
    function advance() {
      if (!seated || caption.disabled || closing) return;
      if (++page < terraceLines.length) say(terraceLines[page]);
      else {
        closing = true;
        caption.hidden = true;
        window.setTimeout(resolve, 1100);
      }
    }
    room.onclick = (event) => {
      if (
        event.target instanceof Element &&
        event.target.closest(".restaurant-sound")
      )
        return;
      advance();
    };
    room.onkeydown = (event) => {
      if (event.code === "KeyE" && !event.repeat) advance();
    };
    function frame(now: number) {
      if (!room.open) return;
      age += Math.min(0.08, (now - previous) / 1000);
      previous = now;
      // Resolve the small facial features at twice the elevator's logical resolution.
      const h = seated ? 450 : 900;
      const w = Math.round((room.clientWidth * h) / room.clientHeight);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      if (!seated && age >= 8) {
        seated = true;
        room.classList.add("on-terrace");
        age = 0;
        canvas.setAttribute(
          "aria-label",
          "Даша полулежит на высоком стуле, положив ноги Сергею на колени. На столе два коктейля.",
        );
        onTerrace();
      }
      if (seated) {
        g.imageSmoothingEnabled = true;
        const ratio = room.clientHeight / h;
        const top = Math.max(0, (caption.offsetHeight + 24) / ratio);
        const scale = Math.min(
          w / (roof.width * 0.83),
          (h - top) / roof.height,
        );
        const rw = roof.width * scale;
        const rh = roof.height * scale;
        const left = (w - rw) / 2;
        const y = Math.max(top, (h - rh) / 2);
        g.clearRect(0, 0, w, h);
        g.drawImage(roof, left, y, rw, rh);
        const sergeySpeaking = terraceLines[page]?.[0] === "Сергей";
        const anchor = (left + rw * (sergeySpeaking ? 0.71 : 0.24)) * ratio;
        const margin = caption.offsetWidth / 2 + 8;
        const center = Math.max(
          margin,
          Math.min(room.clientWidth - margin, anchor),
        );
        caption.style.left = center + "px";
        caption.style.top =
          (y + rh * (sergeySpeaking ? 0.11 : 0.16)) * ratio - 14 + "px";
        caption.style.setProperty("--tail", anchor - center + "px");
        if (age < 0.65) {
          g.fillStyle = "rgba(18,13,20," + (1 - age / 0.65) + ")";
          g.fillRect(0, 0, w, h);
        } else if (caption.disabled) {
          say(terraceLines[0]);
          caption.hidden = caption.disabled = false;
          caption.focus();
        }
      } else {
        elevator(w, h);
        say(liftLines[age < 3.4 ? 0 : 1]);
        caption.hidden = age > 6.7;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    void reveal();
  });
}
