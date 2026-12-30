import type { Cafe } from "./cafe";
import { rollWheels } from "./wheels";
const assets = {
  patriki: ["patriki-people", "luxury", "patriki-cars"],
  vienna: ["terraces", "vienna-people", "seat", "service", "sip"],
  beijing: ["luxury", "people", "walk", "walk-extra", "hotel-entry"],
  pyongyang: ["transit", "riverside-people"],
};
type Location = keyof typeof assets;
type Art = Record<string, HTMLImageElement>;

export async function loadCityLife(id: string) {
  if (id !== "beijing" && id !== "pyongyang" && id !== "vienna" && id !== "patriki") return;
  const art: Art = {};
  await Promise.all(
    assets[id].map(async (name) => {
      const image = new Image();
      image.src = "./art/" + name + ".webp";
      await image.decode();
      art[name] = image;
    }),
  );
  return art;
}

// Head anchors and baseline offsets compensate for differences across the four poses.
const headCenters = [
  [160, 157, 153, 150],
  [158, 159, 153, 148],
  [165, 156, 162, 157],
];

const guideX = 610;

export function groupPosition(time: number) {
  const cycle = time % 38;
  const progress = Math.min(
    1,
    Math.max(0, (cycle - 4) / 13),
    Math.max(0, (36 - cycle) / 13),
  );
  return 185 * progress;
}
export const hotelX = 656;
export const points = {
  beijing: [{ name: "Витрина бутика", x: 873, y: 279, width: 48, height: 100 }],
  pyongyang: [
    { name: "Гид", x: guideX, y: 348, width: 46, height: 82 },
    {
      name: "Сфотографировать панораму",
      x: 390,
      y: 283,
      width: 55,
      height: 50,
    },
    { name: "Запись в блокнот", x: 905, y: 283, width: 55, height: 50 },
    { name: "Спросить гида о башне", x: 665, y: 302, width: 48, height: 50 },
  ],
};

export function drawCityLife(
  g: CanvasRenderingContext2D,
  art: Art,
  time: number,
  left: number,
  width: number,
  light: (x: number, y: number, w: number, h: number, color: string) => void,
  cafe?: Cafe,
) {
  const visible = (x: number, margin: number) =>
    x + margin >= left && x - margin <= left + width;
  function figure(frame: number, x: number, y: number, h: number, pace = 0) {
    if (!visible(x, 40)) return;
    const walking = frame !== 3;
    const row = [0, 1, 0, 0, 1, 1, 2, 2][frame];
    const sheet = walking
      ? frame === 2 || frame === 5 || frame === 7
        ? art["walk-extra"]
        : art.walk
      : art.people;
    const sw = sheet.width / 4;
    const sh = sheet.height / (walking ? 3 : 2);
    const w = Math.round((h * sw) / sh);
    const walkingBeijing = walking;
    const step = walkingBeijing
      ? Math.floor(Math.abs(x) / (h * 0.085)) % 4
      : pace
        ? Math.floor(time * pace + frame * 1.6) % 4
        : 1;
    light(x, y, 22, 4, "#15132dc0");
    g.save();
    g.translate(Math.round(x), y);
    const sx = (walking ? step : frame % 4) * sw;
    const sy = row * sh;
    if (frame === 0 || frame === 7 || frame === 1) g.scale(-1, 1);
    const anchor = walkingBeijing ? headCenters[frame][step] : sw / 2;
    const baseline = walkingBeijing ? [247, 244, 249][frame] : sh;
    const bob = walkingBeijing && step % 2 ? 1 : 0;
    g.drawImage(
      sheet,
      sx,
      sy,
      sw,
      sh,
      -Math.round((anchor * w) / sw),
      -Math.round((h * baseline) / sh) - bob,
      w,
      h,
    );
    g.restore();
  }

  function pedestrian(
    row: number,
    x: number,
    y: number,
    h: number,
    direction: number,
    walking: boolean,
  ) {
    if (!visible(x, 36)) return;
    const people = art["vienna-people"] ?? art["riverside-people"];
    const cell = people.width / 4;
    const rowHeight = people.height / 4;
    const step = art.terraces
      ? Math.floor(Math.abs(x) / (h * 0.085))
      : Math.floor(time * (3.2 + row * 0.24) + row);
    const pose = walking ? [0, 1, 2, 1][step % 4] : 3;
    const w = Math.round((h * cell) / rowHeight);
    const sway = walking ? 0 : Math.sin(time * 1.9 + row * 1.7);
    light(x, y, 19, 4, "#15132dc0");
    g.save();
    g.translate(Math.round(x), y);
    g.scale(direction, 1);
    g.drawImage(
      people,
      pose * cell,
      row * rowHeight,
      cell,
      rowHeight,
      -w / 2,
      -h - sway,
      w,
      h + sway,
    );
    g.restore();
  }
  if (art.terraces) {
    pedestrian(0, -60 + ((time * 25 + 705) % 1340), 415, 76, 1, true);
    pedestrian(1, 1280 - ((time * 22 + 180) % 1340), 418, 80, -1, true);
    pedestrian(2, -60 + ((time * 15 + 185) % 1340), 411, 72, 1, true);
    if (cafe?.serving) {
      const image = art.service;
      const h = 82;
      const w = (h * image.width) / 4 / image.height;
      g.save();
      g.translate(Math.round(cafe.waiterX) - (cafe.pose === 2 ? 12 : 0), 405);
      g.scale(cafe.goingLeft ? -1 : 1, 1);
      g.drawImage(
        image,
        (cafe.pose * image.width) / 4,
        0,
        image.width / 4,
        image.height,
        -w / 2,
        -h,
        w,
        h,
      );
      g.restore();
    } else if (cafe) {
      pedestrian(
        3,
        cafe.waiterX,
        405,
        80,
        cafe.goingLeft ? -1 : 1,
        cafe.waiterX !== 716 || cafe.goingLeft,
      );
    }
    return;
  }

  function vehicle(
    frame: number,
    x: number,
    y: number,
    h: number,
    reverse = false,
    door = 0,
  ) {
    const sheet = art.luxury ?? art.transit;
    const sw = sheet.width / 3;
    const sh = sheet.height;
    const w = Math.round((h * sw) / sh);
    if (!visible(x, w / 2 + 42)) return;
    const sx = (frame % 3) * sw;
    const sy = 0;
    g.save();
    g.translate(Math.round(x), y);
    if (reverse) g.scale(-1, 1);
    light(0, 0, w * 0.52, 6, "#0c0b24cc");
    if (art.luxury) {
      g.save();
      g.globalAlpha = 0.22;
      g.scale(1, -0.54);
      g.drawImage(sheet, sx, sy, sw, sh, -w / 2, -h, w, h);
      g.restore();
    }
    g.drawImage(sheet, sx, sy, sw, sh, -w / 2, -h, w, h);
    g.save();
    g.translate(-w / 2, -h);
    g.scale(w / sw, h / sh);
    rollWheels(
      g,
      sheet,
      art.luxury ? "luxury" : "transit",
      frame % 3,
      h / sh,
      reverse ? -x : x,
    );
    if (door > 0) {
      // The rear door pivots on the back pillar of the limousine.
      const hinge = 121;
      const panel = 82;
      const angle = door * 0.88;
      const span = Math.cos(angle);
      const depth = Math.sin(angle);
      g.fillStyle = "#130f19";
      g.fillRect(hinge, 36, panel, 94);
      g.fillStyle = "#443331";
      g.fillRect(hinge + 4, 83, panel - 8, 32);
      g.fillStyle = "#a18259";
      g.fillRect(hinge + 5, 126, panel - 6, 3);
      g.save();
      g.translate(hinge, 36);
      g.transform(span, depth * 0.36, 0, 1, 0, 0);
      g.drawImage(sheet, hinge, 36, panel, 94, 0, 0, panel, 94);
      g.fillStyle = "#ccb79b";
      g.fillRect(panel - 3, 0, 3, 94);
      g.fillRect(0, 91, panel, 3);
      g.restore();
    }
    g.restore();
    const head = w * 0.43;
    g.globalCompositeOperation = "lighter";
    light(head, -h * 0.4, 12, 8, "#fff3b798");
    light(head + 19, -h * 0.25, 36, 11, "#fff3bf55");
    light(head + 6, 5, 23, 13, "#ffdb9255");
    g.restore();
  }

  if (art.luxury) {
    const hotel = art["hotel-entry"];
    const h = 86;
    const w = Math.round((h * hotel.width) / hotel.height);
    g.drawImage(hotel, hotelX - w / 2, 343 - h, w, h);
    const cycle = time % 32;
    const arrival = Math.min(1, cycle / 6);
    const departure = Math.max(0, cycle - 13);
    const car = 611 - 400 * (1 - arrival) ** 2 + departure ** 2 * 9;
    const door = Math.max(0, Math.min(1, cycle - 6, 12 - cycle));
    vehicle(0, car, 365, 42, false, door);
    const passing = (time + 4) % 23;
    if (passing < 9) vehicle(2, 1350 - passing * 172, 383, 36, true);
    if (passing > 12) vehicle(1, 1350 - (passing - 12) * 146, 383, 40, true);
    figure(3, 722, 350, 74);
    figure(0, 1290 - ((time * 32 + 400) % 1360), 402, 75, 6);
    figure(1, 1290 - ((time * 26 + 150) % 1360), 400, 73, 5);
    figure(2, -70 + ((time * 29 + 210) % 1360), 405, 74, 5.4);
  } else {
    g.fillStyle = "#241c3d85";
    g.fillRect(left, 346, width, 30);
    g.fillStyle = "#b291a0";
    g.fillRect(left, 376, width, 2);
    const cycle = time % 58;
    const coach =
      365 - Math.max(0, 5 - cycle) ** 2 * 5 + Math.max(0, cycle - 15) ** 2 * 3;
    vehicle(4, coach, 370, 81);
    const trolley = 1400 - ((time * 36 + 80) % 2088);
    g.fillStyle = "#211d374d";
    g.fillRect(left, 284, width, 1);
    vehicle(3, trolley, 370, 89, true);
    for (const [row, x, y, delay] of [
      [0, guideX, 397, 0],
      [1, 550, 395, 0.65],
      [2, 496, 400, 1.2],
    ]) {
      const local = (time + 38 - delay) % 38;
      const moving = (local > 4 && local < 17) || (local > 23 && local < 36);
      const direction =
        row === 0 && !moving ? -1 : local >= 23 && local < 36 ? -1 : 1;
      pedestrian(
        row,
        x + groupPosition(local),
        y,
        76 - row * 2,
        direction,
        moving,
      );
    }
    pedestrian(3, 1290 - ((time * 15 + 240) % 1360), 394, 72, -1, true);
  }
}
