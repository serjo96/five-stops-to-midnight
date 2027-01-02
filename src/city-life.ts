import { groupPosition, type LocalGreeting, type SmokeWalk } from "./pyongyang";
import type { Cafe } from "./cafe";
import { rollWheels } from "./wheels";
import { beijingAnchors, drawPedestrianPose, drawWalkFrame, riversideAnchors, stride, viennaAnchors } from "./pedestrian";
const assets = {
  patriki: ["patriki-people", "patriki-walk", "luxury", "patriki-cars"],
  vienna: ["terraces", "vienna-people", "seat", "service", "sip"],
  beijing: ["luxury", "people", "walk", "walk-extra", "hotel-entry"],
  pyongyang: ["transit", "riverside-people", "riverside-walk", "riverside-watcher", "riverside-smoke", "riverside-bin"],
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

export const hotelX = 656;
export const points = {
  beijing: [{ name: "Витрина бутика", x: 873, y: 279, width: 48, height: 100 }],
};

export function drawCityLife(
  g: CanvasRenderingContext2D,
  art: Art,
  time: number,
  left: number,
  width: number,
  light: (x: number, y: number, w: number, h: number, color: string) => void,
  cafe?: Cafe,
  guide?: { x: number; face: number; steps: number; walk?: SmokeWalk; greeting?: LocalGreeting; drawStreetProps: () => void },
) {
  const visible = (x: number, margin: number) =>
    x + margin >= left && x - margin <= left + width;
  function figure(frame: number, x: number, y: number, h: number) {
    if (!visible(x, 40)) return;
    const walking = frame !== 3;
    const row = frame === 1 ? 1 : 0;
    light(x, y, 22, 4, "#15132dc0");
    g.save();
    g.translate(Math.round(x), y);
    if (frame < 2) g.scale(-1, 1);
    if (walking) {
      const phase = stride(frame < 2 ? 1290 - x : x + 70, h);
      const pose = Math.floor(phase / 2);
      drawPedestrianPose(g, frame === 2 ? art["walk-extra"] : art.walk, 3, row, pose, h, beijingAnchors[frame][pose], phase);
    } else {
      drawPedestrianPose(g, art.people, 2, 0, 3, h, [150, 300]);
    }
    g.restore();
  }

  function pedestrian(
    row: number,
    x: number,
    y: number,
    h: number,
    direction: number,
    distance?: number,
  ) {
    if (!visible(x, 36)) return;
    const phase = distance === undefined ? undefined : stride(distance, h);
    light(x, y, 19, 4, "#15132dc0");
    g.save();
    g.translate(Math.round(x), y);
    g.scale(direction, 1);
    if (art.terraces) {
      const pose = phase === undefined ? 3 : [0, 0, 1, 2, 2, 2, 1, 0][phase];
      drawPedestrianPose(g, art["vienna-people"], 4, row, pose, h, viennaAnchors[row][pose], phase);
    } else if (phase === undefined) {
      drawPedestrianPose(g, art["riverside-people"], 4, row, 3, h, riversideAnchors[row]);
    } else {
      drawWalkFrame(g, art["riverside-walk"], 4, row, phase, h);
    }
    g.restore();
  }
  if (art.terraces) {
    pedestrian(0, -60 + ((time * 25 + 705) % 1340), 415, 76, 1, time * 25 + 705);
    pedestrian(1, 1280 - ((time * 22 + 180) % 1340), 418, 80, -1, time * 22 + 180);
    pedestrian(2, viennaPedestrianX(time), 411, 72, 1, time * 15 + 185);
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
        cafe.waiterX !== 716 || cafe.goingLeft ? cafe.waiterX : undefined,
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
    const passingCar = passing < 9 ? 1350 - passing * 172 :
      passing > 12 ? 1350 - (passing - 12) * 146 : undefined;
    if (passingCar !== undefined)
      vehicle(passing < 9 ? 2 : 1, passingCar, 383, passing < 9 ? 36 : 40, true);
    figure(3, 722, 350, 74);
    figure(0, 1290 - ((time * 32 + 400) % 1360), 402, 75);
    figure(1, 1290 - ((time * 26 + 150) % 1360), 400, 73);
    figure(2, -70 + ((time * 29 + 210) % 1360), 405, 74);
    return passingCar;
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
    if (guide) {
      guide.drawStreetProps();
      const { walk } = guide;
      pedestrian(0, walk?.guideX ?? guide.x, 397, 76, guide.face,
        walk?.active ? undefined : guide.steps || undefined);
    }
    for (const [row, x, y, delay] of [
      [1, 550, 395, 0.65],
      [2, 496, 400, 1.2],
    ]) {
      const local = ((guide?.walk?.tourTime ?? time) + 38 - delay) % 38;
      const direction = local >= 23 ? -1 : 1;
      const distance = groupPosition(local);
      const moving = distance > 0.8 && distance < 184.2 && !guide?.greeting?.active;
      pedestrian(
        row,
        x + distance,
        y,
        76 - row * 2,
        direction,
        moving ? (direction > 0 ? distance : 185 - distance) : undefined,
      );
    }
    const local = guide?.greeting;
    if (local?.visible) {
      pedestrian(3, local.x, 418, 82, local.direction, local.walking ? local.x : undefined);
    }
  }
}

export function viennaPedestrianX(time: number) {
  return -60 + ((time * 15 + 185) % 1340);
}

export function drawWatcher(g: CanvasRenderingContext2D, sheet: HTMLImageElement, walk: SmokeWalk) {
  const pose = walk.moving ? [1, 2, 3, 2][Math.floor(walk.distance / 13) % 4] : 0;
  const width = sheet.width / 4;
  const scale = 74 / sheet.height;
  g.save();
  g.translate(Math.round(walk.x), 404);
  g.scale(walk.face, 1);
  g.imageSmoothingEnabled = true;
  g.drawImage(sheet, pose * width, 0, width, sheet.height,
    -width * scale / 2, -69, width * scale, 74);
  g.restore();
}
