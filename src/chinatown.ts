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
export const restaurantArrival = [
  "Вот мы и пришли. Поднимемся?",
];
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
  g.drawImage(art["god-facade"], godEntrance.x - godEntrance.width / 2 - left, godEntrance.bottom - godEntrance.height, godEntrance.width, godEntrance.height);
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
    const travel = time * (10 + i % 4) + i * 37;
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
      const x = (travel + i * span / 7 + 105 * side) % span;
      const screenX = (x + span) % span - 50 - left;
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
  const [kitchen, roof, dasha, sergey, staff] = await Promise.all(
    [
      "lift-kitchens.webp",
      "rooftop-memory.webp",
      "summer.png",
      "companion.png",
      "vaso-walk.webp",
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
    img: HTMLImageElement,
    x: number,
    y: number,
    h: number,
    turn: number,
    woman: boolean,
  ) {
    const sx = woman ? 45 : 0,
      sy = woman ? 5 : 0;
    const sw = woman ? 134 : img.width,
      sh = woman ? 206 : img.height;
    const w = (h * sw) / sh,
      head = Math.round(sh * 0.26),
      neck = (head * h) / sh;
    g.save();
    g.translate(x, y - h);
    if (!woman) g.scale(-1, 1);
    g.drawImage(img, sx, sy + head, sw, sh - head, -w / 2, neck, w, h - neck);
    g.translate(turn * 2, neck);
    g.rotate(turn * 0.07);
    g.scale(1 - 0.23 * turn, 1);
    g.drawImage(img, sx, sy, sw, head, -w / 2, -neck, w, neck + 1);
    g.restore();
  }
  function elevator(w: number, h: number) {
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
    const span = Math.max(180, vw / 2 - 62);
    function walker(x: number, y: number, dir: number, row: number) {
      const frame = Math.floor(age * 6) % 4;
      g.save();
      g.translate(x, y);
      g.scale(dir, 1);
      g.drawImage(staff, frame * 240, row * 240, 240, 240, -36, -72, 72, 72);
      g.restore();
    }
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
      for (let i = 0; i < 3; i++) {
        const progress = (age * 0.16 + i * 0.31 + (side > 0 ? 0.45 : 0)) % 1;
        walker(
          88 + progress * 48,
          top + storey * (i + 0.94),
          i % 2 ? -1 : 1,
          0,
        );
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
      for (const offset of [0, 0.5]) {
        const p = (age * 0.13 + offset + i * 0.27) % 1;
        walker(-56 + p * 112, (-Math.floor(p * 16) * rise) / 16, 1, 0);
      }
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
    const exit = Math.min(1, Math.max(0, (age - 7.25) / 0.72));
    const glance = (at: number) =>
      reduced ? 0 : Math.max(0, 1 - Math.abs(age - at) / 0.65);
    rider(
      dasha,
      -19 - exit * 9,
      97 + exit * 39,
      144 + exit * 18,
      glance(1.6) + glance(4.7),
      true,
    );
    rider(
      sergey,
      17 + exit * 6,
      96 + exit * 26,
      157 + exit * 12,
      glance(2.8) + glance(5.5),
      false,
    );
    const open = Math.min(1, Math.max(0, (age - 6.65) / 0.7));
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
      if (event.target instanceof Element && event.target.closest(".restaurant-sound")) return;
      advance();
    };
    room.onkeydown = (event) => {
      if (event.code === "KeyE" && !event.repeat) advance();
    };
    function frame(now: number) {
      if (!room.open) return;
      age += Math.min(0.08, (now - previous) / 1000);
      previous = now;
      const w = Math.round((room.clientWidth * 450) / room.clientHeight),
        h = 450;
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
        const ratio = room.clientHeight / h;
        const top = Math.max(0, (caption.offsetHeight + 24) / ratio);
        const scale = Math.min(w / (roof.width * 0.83), (h - top) / roof.height);
        const rw = roof.width * scale;
        const rh = roof.height * scale;
        const left = (w - rw) / 2;
        const y = Math.max(top, (h - rh) / 2);
        g.clearRect(0, 0, w, h);
        g.drawImage(roof, left, y, rw, rh);
        const sergeySpeaking = terraceLines[page]?.[0] === "Сергей";
        const anchor = (left + rw * (sergeySpeaking ? 0.71 : 0.24)) * ratio;
        const margin = caption.offsetWidth / 2 + 8;
        const center = Math.max(margin, Math.min(room.clientWidth - margin, anchor));
        caption.style.left = center + "px";
        caption.style.top = (y + rh * (sergeySpeaking ? 0.11 : 0.16)) * ratio - 14 + "px";
        caption.style.setProperty("--tail", (anchor - center) + "px");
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
