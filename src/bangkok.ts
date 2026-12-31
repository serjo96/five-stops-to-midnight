import { beijingAnchors, drawPedestrianPose, stride } from "./pedestrian";
import { rollWheels } from "./wheels";
import { bangkok } from "./city";

const files = [
  "god-facade",
  "yaowarat",
  "yaowarat-terrace",
  "companion",
  "companion-walk",
  "train",
  "scooters",
  "cars",
  "tuk-blue",
  "tuk-red",
  "office",
  "vaso",
  "walk",
  "walk-extra",
  "kempinski",
  "asphalt",
] as const;
type BangkokArt = Record<(typeof files)[number], HTMLImageElement>;

export const hotel = { x: 1360, bottom: 310, height: 225 };

export async function loadBangkokArt() {
  const art = {} as BangkokArt;
  await Promise.all(
    files.map(async (name) => {
      const image = new Image();
      image.src =
        "./art/" +
        name +
        (name === "god-facade" || name === "companion-walk" || name.startsWith("yaowarat") || name === "walk" || name === "walk-extra" || name === "vaso" || name === "asphalt" || name === "cars" ? ".webp" : ".png");
      await image.decode();
      art[name] = image;
    }),
  );
  return art;
}

export function drawBangkok(
  g: CanvasRenderingContext2D,
  art: BangkokArt,
  sky: HTMLImageElement,
  width: number,
  left: number,
  time: number,
  highlight: boolean,
) {
  const panoramaWidth = 1350;
  const start = width < 420 ? 0.333 : 0.17;
  const offset = Math.round(
    (panoramaWidth - width) * (start + ((1 - start) * left) / (bangkok.width - width)),
  );
  // Keep the base of the skyline fixed at the far curb.
  const curb = 315;
  const skyHeight = 458;
  const skyTop = curb - skyHeight * (550 / sky.height);
  g.drawImage(sky, -offset, skyTop, panoramaWidth, skyHeight);

  function sprite(
    image: HTMLImageElement,
    center: number,
    bottom: number,
    height: number,
    reverse = false,
  ) {
    const w = Math.round((height * image.width) / image.height);
    g.save();
    g.translate(Math.round(center), bottom);
    if (reverse) g.scale(-1, 1);
    g.drawImage(image, -w / 2, -height, w, height);
    g.restore();
  }

  const train = ((time * 84 + 720) % 1950) - 280;
  sprite(
    art.train,
    train - offset,
    Math.round(skyTop + skyHeight * (400 / sky.height)),
    26,
  );

  // The viaduct runs behind the tower.
  g.drawImage(
    sky,
    940,
    330,
    140,
    85,
    584 - offset,
    skyTop + (330 * skyHeight) / sky.height,
    87,
    (85 * skyHeight) / sky.height,
  );
  const roadWidth = 390;
  for (let x = -(left % roadWidth); x < width; x += roadWidth) {
    g.drawImage(art.asphalt, Math.floor(x), curb, roadWidth + 1, 135);
  }

  sprite(art.office, 85 - left, 323, 178);

  g.save();
  if (highlight) {
    g.filter =
      "drop-shadow(2px 0 0 #fff0bd) drop-shadow(-2px 0 0 #fff0bd) drop-shadow(0 2px 1px #ffce7e)";
  }
  sprite(art.kempinski, hotel.x - left, hotel.bottom, hotel.height);
  sprite(art.vaso, hotel.x - left, curb - 5, 105);
  g.restore();
  const pavement = hotel.x - left - 180;
  // Match the pavement and the dark curb edge in the panorama.
  g.fillStyle = "#705774";
  g.fillRect(pavement, curb - 9, 360, 9);
  for (let i = 0; i < 20; i++) {
    const x = pavement + i * 18;
    g.fillStyle = i % 3 ? "#94758b" : "#a18498";
    g.fillRect(x, curb - 8, 17, 4);
    g.fillStyle = "#d8b8b5";
    g.fillRect(x, curb - 4, 17, 1);
    g.fillStyle = "#483852";
    g.fillRect(x, curb - 3, 17, 2);
  }
  g.fillStyle = "#211c36";
  g.fillRect(pavement, curb - 1, 360, 1);

  // Fade only at the ends of the street, independently of the camera.
  const walkers = [
    [0, 130, 13, curb - 6],
    [1, 420, -11, curb - 4],
    [2, 640, 16, curb - 5],
    [0, 890, -14, curb - 4],
    [1, 1190, 12, curb - 5],
    [2, 1470, -15, curb - 6],
  ];
  for (const [person, origin, speed, feet] of walkers) {
    const distance = time * speed + origin;
    const worldX = ((distance % bangkok.width) + bangkok.width) % bangkok.width;
    const px = worldX - left;
    if (px < -25 || px > width + 25) continue;
    const phase = stride(distance, 45);
    const pose = Math.floor(phase / 2);
    g.save();
    g.globalAlpha = Math.min(1, worldX / 80, (bangkok.width - worldX) / 80);
    g.translate(Math.round(px), feet);
    g.fillStyle = "#34264188";
    g.fillRect(-9, -1, 18, 2);
    if (speed < 0) g.scale(-1, 1);
    drawPedestrianPose(g, person === 2 ? art["walk-extra"] : art.walk, 3, person === 1 ? 1 : 0,
      pose, 45, beijingAnchors[person][pose], phase);
    g.restore();
  }

  const trafficWidth = 1920;
  const lanes = [
    {
      speed: -39,
      bottom: 356,
      height: 37,
      tuk: "tuk-red" as const,
      start: 1210,
    },
    {
      speed: 47,
      bottom: 398,
      height: 42,
      tuk: "tuk-blue" as const,
      start: 500,
    },
  ];
  function vehicle(
    kind: "cars" | "scooters" | "tuk-blue" | "tuk-red",
    frame: number,
    x: number,
    y: number,
    h: number,
    reverse: boolean,
    distance: number,
  ) {
    if (x < -60 || x > width + 60) return;
    const sheet = art[kind];
    const sw = frame < 0 ? sheet.width : sheet.width / 3;
    const sh = frame < 0 ? sheet.height : sheet.height / 2;
    const w = Math.round((h * sw) / sh);
    g.save();
    g.translate(Math.round(x), y);
    if (reverse) g.scale(-1, 1);
    g.drawImage(
      sheet,
      Math.max(0, frame % 3) * sw,
      Math.max(0, Math.floor(frame / 3)) * sh,
      sw,
      sh,
      -w / 2,
      -h,
      w,
      h,
    );
    g.translate(-w / 2, -h);
    g.scale(w / sw, h / sh);
    rollWheels(g, sheet, kind, frame, h / sh, distance);
    g.restore();
  }

  function brakeLights(
    x: number,
    y: number,
    height: number,
    frame: number,
    reverse: boolean,
    strength: number,
  ) {
    if (strength <= 0 || x < -60 || x > width + 60) return;
    const rear = [40, 48, 25, 39, 34, 15][frame];
    const lamp = [81, 77, 82, 84, 100, 99][frame];
    const scale = height / 202;
    g.save();
    g.translate(Math.round(x), y);
    if (reverse) g.scale(-1, 1);
    g.translate(Math.round((rear - 200) * scale), 0);
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = strength;
    const lightY = Math.round((lamp - 202) * scale);
    const glow = g.createRadialGradient(0, lightY, 0, 0, lightY, 10);
    glow.addColorStop(0, "#ff1414bb");
    glow.addColorStop(1, "#ff141400");
    g.fillStyle = glow;
    g.fillRect(-10, lightY - 10, 20, 20);
    g.fillStyle = "#ff2928";
    g.fillRect(-3, lightY - 1, 6, 3);
    g.fillStyle = "#ffb291";
    g.fillRect(-2, lightY, 4, 1);
    // Broken horizontal highlights follow the grain of the wet road.
    g.fillStyle = "#ff2837";
    for (let row = 0; row < 16; row++) {
      const spread = 3 + Math.round(3 * Math.sin(row * 2.1 + frame));
      g.globalAlpha = strength * (1 - row / 16) * (row % 3 ? 0.36 : 0.12);
      g.fillRect(-spread, row, spread * 2 + 2, 1);
    }
    g.restore();
  }

  for (const lane of lanes) {
    const reverse = lane.speed < 0;
    const phase = time * 0.85 + (reverse ? 0 : 2.4);
    const braking = Math.max(
      0,
      Math.min(1, -Math.sin(phase) * 3, (1 + Math.cos(phase)) * 4),
    );
    const travel = lane.speed * (time - (0.96 * Math.sin(phase)) / 0.85);
    const position = (distance: number) =>
      ((((distance + lane.start + travel) % trafficWidth) + trafficWidth) %
        trafficWidth) -
      120 -
      left;
    const cars = [0, 4, 2, 1, 5, 3, 2, 4, 0, 1, 3, 5];
    for (const [i, frame] of cars.entries()) {
      const distance = i * 160;
      const x = position(distance);
      const y = lane.bottom - (i % 2) * 3;
      if (i === 0 || i === 7) {
        vehicle(lane.tuk, -1, x, y, lane.height, reverse, Math.abs(travel));
      } else {
        const h = lane.height + (frame === 3 ? 4 : 1);

        if (x >= -60 && x <= width + 60) {
          g.save();
          g.globalAlpha = 0.18;
          g.translate(x, y);
          g.scale(1, -0.35);
          vehicle("cars", frame, 0, 0, h, reverse, Math.abs(travel));
          g.restore();
        }
        vehicle("cars", frame, x, y, h, reverse, Math.abs(travel));
        brakeLights(x, y, h, frame, reverse, braking);
      }
      const bikeHeight = reverse ? 32 : 33;
      const scooterX = position(distance + 80 + 5 * Math.sin(time * 1.2 + i));
      vehicle(
        "scooters",
        (i + (reverse ? 3 : 0)) % 6,
        scooterX,
        lane.bottom + (reverse ? 5 : 3),
        bikeHeight,
        reverse,
        Math.abs(travel) + (reverse ? -1 : 1) * 5 * Math.sin(time * 1.2 + i),
      );
    }
  }
}
