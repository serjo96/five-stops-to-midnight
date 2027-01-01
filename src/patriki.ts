import { spinCarRims } from "./wheels";
import { drawPedestrianPose, drawWalkFrame, stride, winterAnchors } from "./pedestrian";

// Positions follow the restaurant entrances and the two vanishing points in the panorama.
const guests = [
  { x: 253, y: 362, height: 56, outfit: 0, facing: 1, turn: 0 },
  { x: 279, y: 365, height: 59, outfit: 1, facing: -1, turn: 3 },
  { x: 302, y: 359, height: 53, outfit: 2, facing: -1, turn: 6 },
  { x: 931, y: 365, height: 58, outfit: 3, facing: 1, turn: 2 },
  { x: 960, y: 363, height: 55, outfit: 0, facing: -1, turn: 5 },
];

// Each path starts and ends behind a foreground object. Coordinates are in
// the 1350px panorama, including the outlines of the parked cars and corners.
const lanes = [
  {
    from: [708, 296], to: [861, 352], outfit: 1, duration: 14, offset: 8,
    visible: [
      [728, 247], [834, 247], [834, 339], [827, 334], [801, 330],
      [790, 320], [756, 319], [753, 326], [724, 327], [728, 302],
    ],
  },
  {
    from: [1187, 298], to: [1068, 350], outfit: 3, duration: 15, offset: 6,
    visible: [[1083, 242], [1166, 242], [1166, 310], [1133, 337], [1083, 357]],
  },
  {
    from: [1180, 301], to: [1380, 360], outfit: 2, duration: 17, offset: 10,
    visible: [[1200, 245], [1350, 245], [1350, 370], [1270, 348], [1200, 309]],
  },
];

const cars = [
  { classic: true, frame: 0, width: 149, lamp: [444, 115] },
  { classic: false, frame: 2, width: 143, lamp: [428, 92] },
  { classic: false, frame: 1, width: 160, lamp: [424, 94] },
  { classic: true, frame: 1, width: 140, lamp: [431, 133] },
  { classic: false, frame: 0, width: 172, lamp: [438, 93] },
];
const carSpeed = 82;
const sportsSpeed = 125;
const spacing = 330;
const entry = -100;
export const sportsPosition = (time: number) => entry + time * sportsSpeed;

export function drawPatrikiTraffic(
  g: CanvasRenderingContext2D,
  luxury: HTMLImageElement,
  classics: HTMLImageElement,
  time: number,
  left: number,
  width: number,
  streetWidth: number,
  light: (x: number, y: number, w: number, h: number, color: string) => void,
  carTime: number,
) {
  // The first car passes independently. The rest enter from beyond the
  // left edge when Dasha starts her walk to the middle of the street.
  const leadDistance = time * carSpeed;
  drawCar(cars[0], 410 + leadDistance, leadDistance);
  if (carTime > 0) {
    const distance = carTime * carSpeed;
    const span = Math.max(streetWidth + 200, cars.length * spacing);
    drawCar(cars[1], sportsPosition(carTime), carTime * sportsSpeed);
    for (let i = 2; i <= cars.length; i++) {
      const travel = distance - (i - 1) * spacing;
      if (travel >= 0) drawCar(cars[i % cars.length], entry + travel % span, travel);
    }
  }

  function drawCar(car: typeof cars[number], x: number, distance: number) {
    if (x < left - 155 || x > left + width + 95) return;
    const sheet = car.classic ? classics : luxury;
    const scale = car.width / 480;
    const baseline = car.classic ? 205 : 165;
    light(x, 396, car.width / 2, 4, "#15152acc");
    g.save();
    g.translate(Math.round(x - car.width / 2), 397 - baseline * scale);
    g.scale(scale, scale);
    g.drawImage(sheet, car.frame * 480, 0, 480, sheet.height, 0, 0, 480, sheet.height);
    spinCarRims(g, car.frame, car.classic, distance / scale);
    g.restore();
    const headX = Math.round(x - car.width / 2) + car.lamp[0] * scale;
    const headY = 397 + (car.lamp[1] - baseline) * scale;
    g.save();
    g.globalCompositeOperation = "lighter";
    light(headX, headY, 12, 8, "#fff4baad");
    light(headX + 24, headY + 5, 42, 11, "#ffe5a157");
    g.beginPath();
    g.rect(headX, 374, 85, 26);
    g.clip();
    light(headX + 19, 391, 35, 12, "#ffcb705e");
    for (let y = 382; y < 400; y += 3) {
      const ripple = Math.sin(y * 2 + time * 3);
      g.fillStyle = "#ffdb8c42";
      g.fillRect(Math.round(headX + 9 + ripple * 6), y, 18 + ripple * 8, 1);
    }
    g.restore();
  }
}

export function drawPatriki(
  g: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  walk: HTMLImageElement,
  time: number,
  left: number,
  width: number,
) {
  // The scene already translates by -left. Match the slower storefront layer.
  const shift = Math.round(left * 0.91);
  function person(x: number, y: number, height: number, outfit: number, facing: number, pose: number, phase?: number) {
    const screenX = Math.round(x - shift);
    if (screenX < -35 || screenX > width + 35) return;
    g.save();
    g.translate(screenX + left, Math.round(y));
    g.scale(facing, 1);
    g.fillStyle = "#17142699";
    g.beginPath();
    g.ellipse(0, 0, height * 0.21, height * 0.044, 0, 0, Math.PI * 2);
    g.fill();
    if (phase === undefined) {
      drawPedestrianPose(g, sheet, 4, outfit, pose, height, winterAnchors[outfit][pose]);
    } else {
      drawWalkFrame(g, walk, 3, outfit - 1, phase, height);
    }
    g.restore();
  }

  for (const lane of lanes) {
    const age = (time + lane.offset) % lane.duration;
    const progress = (age / lane.duration) ** 1.35;
    const x = lane.from[0] + (lane.to[0] - lane.from[0]) * progress;
    const depth = 1 - (1 - progress) ** 2;
    const y = lane.from[1] + (lane.to[1] - lane.from[1]) * depth;
    const height = 19 + 29 * depth;
    const distance = Math.hypot(x - lane.from[0], y - lane.from[1]);
    const phase = stride(distance, height);
    g.save();
    g.beginPath();
    for (const [px, py] of lane.visible) g.lineTo(px + left - shift, py);
    g.closePath();
    g.clip();
    person(x, y, height, lane.outfit, Math.sign(lane.to[0] - lane.from[0]), 2, phase);
    g.restore();
  }
  // A guest paces along the near edge of the cafe terrace, between the lamp and the corner.
  const cafeTime = time % 14;
  const walkTime = 2.4;
  const approaching = cafeTime < 7;
  const stroll = Math.min(1, (cafeTime % 7) / walkTime);
  const eased = stroll * stroll * (3 - 2 * stroll);
  const distance = approaching ? eased : 1 - eased;
  const height = 51 - 6 * distance;
  const phase = stroll < 1 ? stride(eased * 32, height) : undefined;
  person(584 + 31 * distance, 360 - 8 * distance, height, 2, approaching ? 1 : -1, 2, phase);
  for (const guest of guests) {
    const speaking = (time + guest.turn) % 9 < 1.8;
    person(guest.x, guest.y, guest.height, guest.outfit, guest.facing, speaking ? 3 : 2);
  }
}
