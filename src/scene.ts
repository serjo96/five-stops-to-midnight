import { drawChinatown, godEntrance, restaurant } from "./chinatown";
import { freeTable, guestTable, type Cafe } from "./cafe";
import { outfitAction, outfitFrame } from "./wardrobe";
import { poster, posterX, posterY, type Agent } from "./agent";
import { drawCityLife, drawWatcher, points, type loadCityLife } from "./city-life";
import { magazine } from "./korea";
import { stops, ashBinX, type LocalGreeting, type SmokeWalk } from "./pyongyang";
import { playVienna } from "./wheel-sound";
import { treeCharms } from "./finale";
import { hotel, drawBangkok, type loadBangkokArt } from "./bangkok";
import { finale, type moscow } from "./city";
import { drawPatriki, drawPatrikiTraffic } from "./patriki";
type City = typeof moscow;
type Art = Record<keyof City["art"], HTMLImageElement>;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

function spriteOutline(image: HTMLImageElement, frame: number, count: number, width: number, height: number) {
  const outline = document.createElement("canvas");
  outline.width = width + 2;
  outline.height = height + 2;
  const ctx = outline.getContext("2d")!;
  const cell = image.width / count;
  for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]]) {
    ctx.drawImage(image, frame * cell, 0, cell, image.height, x, y, width, height);
  }
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#ffe6a5";
  ctx.fillRect(0, 0, outline.width, outline.height);
  return outline;
}

export function createScene(
  canvas: HTMLCanvasElement,
  c: City,
  a: Art,
  bangkok?: Awaited<ReturnType<typeof loadBangkokArt>>,
  life?: Awaited<ReturnType<typeof loadCityLife>>,
) {
  const g = canvas.getContext("2d")!;
  const flakes = Array.from({ length: 480 }, () => [
    Math.random() * 1300,
    Math.random() * 450,
    Math.random(),
  ]);
  let camera = NaN;
  let wasChinatown = false;
  let lead = 52;
  let turnSteps = 0;
  let tramTime = 0;
  let cityTime = 0;

  let trafficTime = 0;
  let idleTime = 0;
  let animationTime = 0;
  const portrait = document.createElement("canvas");
  portrait.width = 134;
  portrait.height = 206;
  const pixels = portrait.getContext("2d")!;
  pixels.imageSmoothingEnabled = false;
  const beijing = c.id === "beijing";
  const vienna = c.id === "vienna";
  const outline = vienna && life ? spriteOutline(life.seat, 0, 2, 196, 134) : undefined;
  const riverside = c.id === "pyongyang";
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const winter = c.id === "moscow";
  const spruce = new Image();
  const seated = new Image();
  const souvenirs = new Image();
  let charmOutlines: HTMLCanvasElement[] = [];
  if (winter) {
    souvenirs.onload = () => {
      charmOutlines = treeCharms.map((_, i) => spriteOutline(souvenirs, i, treeCharms.length, 84, 84));
    };
    spruce.src = "./art/new-year.png";
    seated.src = "./art/winter-seat.webp";
    souvenirs.src = "./art/ornaments.webp";
  }

  function fireworks(width: number, time: number) {
    const colors = ["#ff587b", "#ffce62", "#63efff", "#bb8fff", "#68ffb2"];
    const clock = reducedMotion.matches ? 1 : time;
    g.save();
    g.globalCompositeOperation = "lighter";
    for (let burst = 0; burst < 5; burst++) {
      const phase = ((clock + burst * 0.91) % 4.55) / 3.2;
      if (phase >= 1) continue;
      const cx = width * [0.24, 0.78, 0.49, 0.13, 0.87][burst];
      const cy = [114, 93, 73, 165, 151][burst];
      const radius = Math.min(width * 0.36, burst < 2 ? 110 : 82);
      const color = colors[burst];
      g.globalAlpha = 0.36 * (1 - phase);
      light(cx, cy, radius, radius, color);
      for (let spark = 0; spark < 96; spark++) {
        const angle = spark * 2.4 + burst;
        const speed = radius * (0.48 + (spark % 13) / 24);
        for (let tail = 0; tail < 6; tail++) {
          const age = Math.max(0, phase - tail * 0.024);
          const distance = speed * (1 - (1 - age) ** 3);
          const px = cx + Math.cos(angle) * distance;
          const py = cy + Math.sin(angle) * distance + 48 * age ** 2;
          g.globalAlpha = Math.min(1, (1 - phase) * 2) * (1 - tail / 6);
          g.fillStyle = tail === 0 && spark % 3 === 0 ? "#fff9ca" : color;
          g.fillRect(Math.round(px), Math.round(py), tail < 2 ? 2 : 1, 2);
        }
      }
    }
    g.restore();
  }

  function garlands(time: number) {
    const colors = ["#ffcb59", "#ff797e", "#fff4bc", "#6ae5db"];
    for (let x = 0; x < finale.width; x += 10) {
      const span = (x % 120) / 120;
      const y = Math.round(327 + 64 * span * (1 - span));
      g.fillStyle = "#44324b";
      g.fillRect(x, y, 10, 2);
      const color = colors[(x / 10) % colors.length];
      const bright = Math.sin(time * 2 + x * 0.09) > 0;
      light(x, y + 3, 10, 10, color + (bright ? "99" : "44"));
      g.fillStyle = color;
      g.fillRect(x - 1, y + 1, 3, 4);
      if (bright) {
        g.fillStyle = "#fff9dc";
        g.fillRect(x, y + 2, 1, 2);
      }
    }
  }
  function light(x: number, y: number, w: number, h: number, color: string) {
    g.save();
    g.translate(x, y);
    g.scale(w, h);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, color);
    grad.addColorStop(1, "transparent");
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  function prop(
    img: HTMLImageElement,
    x: number,
    y: number,
    h: number,
    flip = false,
  ) {
    const w = Math.round((h * img.width) / img.height);
    g.save();
    g.translate(Math.round(x), y);
    if (flip) g.scale(-1, 1);
    g.drawImage(img, -Math.round(w / 2), -h, w, h);
    g.restore();
  }
  return (x: number, face: number, steps: number, t: number, dt: number, highlight: boolean, home: boolean, fireworksTime: number | null, cafe: Cafe, tableHighlight: boolean, resting: boolean, agent?: Agent, companionX?: number, tour?: { walk: SmokeWalk; greeting: LocalGreeting }, boutiqueNear = false, chinatown = false, carTime = 0) => {
    const width = home ? finale.width : c.width;
    const patriki = winter && !home;
    const W = Math.round((450 * canvas.clientWidth) / innerHeight);
    const H = 450;
    if (canvas.width !== W * 2 || canvas.height !== H * 2) {
      canvas.width = W * 2;
      canvas.height = H * 2;
      g.imageSmoothingEnabled = false;
    }
    g.setTransform(2, 0, 0, 2, 0, 0);
    // On a reversal Sergey crosses behind Dasha before taking the lead again.
    if (chinatown) {
      const target = face * 52;
      const previousLead = lead;
      lead = wasChinatown ? lead + clamp(target - lead, -dt * 420, dt * 420) : target;
      turnSteps += Math.abs(lead - previousLead);
      companionX = x + lead;
    }
    const focus = chinatown ? x + lead / 2 : resting ? x + (finale.tree - x) / 2 : x;
    // Keep the rightmost ornament and its full tap area inside narrow screens.
    const treeEdge = resting ? finale.tree + 54 - W : 0;
    const target = clamp(focus - W * (W < 420 ? 0.47 : 0.37), treeEdge, width - W);
    camera = Number.isNaN(camera) || chinatown !== wasChinatown
      ? target
      : clamp(
          camera + (target - camera) * (1 - Math.exp(-9 * dt)),
          0,
          width - W,
        );
    wasChinatown = chinatown;
    const left = Math.round(camera * 2) / 2;

    const plazaStart = W < 420 ? 0.23 : 0.04;
    let sx = beijing
      ? (950 - W) * (plazaStart + ((0.96 - plazaStart) * left) / (c.width - W))
      : clamp(
          (winter ? 542 : vienna ? 554 : 580) -
            W * (W < 420 ? 0.55 : 0.61) +
            (left - (c.start - W * (W < 420 ? 0.47 : 0.37))) *
              Math.min(
                0.24,
                (950 - W) / c.width,
                W * 0.00016 + Math.max(0, W - 320) * 0.001,
              ),
          0,
          950 - W,
        );
    // Reveal the dress before the player reaches the shop on narrow screens.
    if (beijing && W < 420) {
      const approach = clamp((x - 690) / 160, 0, 1);
      const displayX = points.beijing[0].x;
      const reveal = Math.max(0, displayX - W * 0.84 - sx);
      sx += Math.min(950 - W - sx, reveal * approach);
    }
    // Let the eastern facade enter the frame on portrait screens.
    if (vienna && W < 420) {
      const progress = clamp((left - freeTable) / (c.width - W - freeTable), 0, 1);
      sx += Math.max(0, posterX - W * 0.55 - sx) * progress;
    }
    if (life && !reducedMotion.matches) cityTime += dt;
    let shift = 0;
    if (bangkok) {
      trafficTime += dt;
      if (chinatown) {
        const venue = Math.abs(x - godEntrance.x) < Math.abs(x - restaurant.x) ? "god" : "restaurant";
        drawChinatown(g, bangkok, W, left, trafficTime, highlight ? venue : undefined);
      }
      else drawBangkok(g, bangkok, a.sky, W, left, trafficTime, highlight);
    } else if (riverside) {
      const start = Math.max(0, c.start - W * 0.47);
      const progress = clamp((left - start) / (c.width - W - start), 0, 1);
      const center = 415 + 285 * progress;
      shift = clamp(center - W / 2, 0, 950 - W);
      const crop = Math.floor(a.sky.height * 0.68);
      const waterBottom = 340;
      g.drawImage(a.sky, 0, 0, a.sky.width, crop, -shift, 0, 950, waterBottom);
      for (let y = 276; y < 339; y += 3) {
        const shimmer = reducedMotion.matches ? 0 : Math.sin(t * 1.4 + y * 1.2) * 1.1;
        g.drawImage(a.sky, 0, y / waterBottom * crop, a.sky.width, crop * 3 / waterBottom,
          -shift + shimmer - 2, y, 954, 3);
      }
      // Tile one complete balustrade bay, cutting halfway between the posts.
      const bay = 443;
      const span = 250;
      for (let tile = -(left % span); tile < W; tile += span) {
        g.drawImage(a.path, 278, 0, bay, a.path.height, tile, 250, span, 201);
      }
    } else if (patriki) {
      const panoramaWidth = 1350;
      const shift = Math.round(left * 0.91);
      g.drawImage(a.sky, -shift, 0, panoramaWidth, H);
      // Increase scroll speed across the near pavement, matching its far edge to the curb.
      for (let y = 401; y < H; y += 2) {
        const depth = (y - 401) / (H - 401);
        const offset = shift + Math.round((left - shift) * depth);
        g.drawImage(a.sky, 0, y * a.sky.height / H, a.sky.width, 2 * a.sky.height / H,
          -offset, y, panoramaWidth, 2);
      }
    } else {
      g.drawImage(a.sky, -Math.round(sx), 0, 950, winter ? 380 : 450);
      if (home) {
        const starX = 541.5 - Math.round(sx);
        const shimmer = reducedMotion.matches ? 0 : t * 0.9;
        g.save();
        g.translate(starX, 16);
        // A travelling highlight on the ruby facets, confined to the spire.
        for (let i = 0; i < 5; i++) {
          g.rotate(Math.PI * 0.4);
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(-1.1, -1.5);
          g.lineTo(0, -4.5);
          g.lineTo(1.1, -1.5);
          g.closePath();
          const glint = (1 + Math.cos(shimmer - i * 1.26)) / 2;
          g.fillStyle = `rgb(${165 + 57 * glint}, ${25 + 26 * glint}, 51)`;
          g.fill();
          g.strokeStyle = "#c78d50";
          g.lineWidth = 0.45;
          g.stroke();
        }
        g.restore();
      }
    }
    if (beijing) {
      g.save();
      g.globalCompositeOperation = "lighter";
      if (boutiqueNear) {
        const glass = points.beijing[0];
        const center = glass.x - sx;
        const top = glass.y - glass.height / 2;
        g.beginPath();
        g.rect(center - glass.width / 2, top, glass.width, glass.height);
        g.clip();
        const glow = 0.25 + 0.06 * Math.sin(cityTime * 2);
        light(center, glass.y, 32, 64, "rgba(255,202,96," + glow + ")");
        g.fillStyle = "#ffdd8c99";
        g.fillRect(center - 22, top + 1, 44, 1);
        g.fillRect(center - 22, top + glass.height - 2, 44, 1);
      }
      g.restore();
      g.save();
      g.globalCompositeOperation = "lighter";
      for (const [i, tower] of [340, 555, 700].entries()) {
        const pulse = 0.5 + 0.5 * Math.sin(cityTime * 0.7 + i * 2);
        light(tower - sx, i === 1 ? 95 : 165, 24, 105, "rgba(72,178,255," + pulse * 0.22 + ")");
      }
      g.restore();
    }
    if (winter && !patriki)
      for (let i = 0; i < 42; i++) {
        const y = 292 + i * 2;
        g.drawImage(
          a.sky,
          0,
          (y / 380) * a.sky.height,
          a.sky.width,
          4.2,
          -Math.round(sx) + Math.round(Math.sin(t * 1.9 + i * 4) * 0.85),
          y,
          950,
          2,
        );
      }
    const snow = (front: boolean) => {
      for (const [u, v, d] of flakes) {
        if (patriki && d < 0.64) continue;
        if (d > 0.75 !== front) continue;
        const px =
          (u +
            12 * Math.sin(t * 0.8 + v) +
            t * (4 + d * 9) -
            left * (0.15 + d)) %
          1300;
        const py = (v + t * (10 + 28 * d)) % 450;
        g.globalAlpha = 0.24 + d * 0.61;
        g.fillStyle = "#fffaff";
        const size = d > 0.93 ? 2 : d > 0.6 ? 1.5 : 1;
        g.fillRect(
          Math.floor(px < 0 ? px + 1300 : px),
          Math.floor(py),
          size,
          size,
        );
      }
      g.globalAlpha = 1;
    };
    if (fireworksTime !== null) fireworks(W, fireworksTime);
    if (winter) snow(false);
    g.save();
    g.translate(-left, 0);
    let passingCar: number | undefined;
    let tramX = 0;
    const walk = tour?.walk;
    const guideX = walk?.guideX ?? x + 62;
    if (riverside) {
      if (life) {
        const bin = life["riverside-bin"];
        drawCityLife(g, life, cityTime, left, W, light, undefined, {
          x: guideX, face, steps, walk, greeting: tour?.greeting,
          drawStreetProps() {
            light(ashBinX, 390, 17, 4, "#17132dc0");
            prop(bin, ashBinX, 390, 34);
            for (const p of c.lamps) {
              light(p, 385, 33, 6, "#30253a99");
              prop(a.lamp, p, 385, 143);
            }
          },
        });
      }
    } else if (vienna) {
      tramTime += dt;
      tramX = (W < 420 ? 458 : 650) - ((tramTime * 38) % 1750);
      playVienna(tramX, x, c.benches, !dt);
      light(tramX, 342, 114, 6, "#452339df");
      prop(a.path, tramX, 343, 124);
      light(tramX - 101, 315, 26, 18, "#ffbe4b75");
      for (const p of c.trees) prop(a.tree, p, 420, 290, p > 600);
      for (const p of c.lamps) prop(a.lamp, p, 418, 169);
      if (life) {
        const guests = life.terraces;
        const sw = guests.width / 3;
        const sh = guests.height / 2;
        for (const [i, p] of c.benches.entries()) {
          if (p < left - 70 || p > left + W + 70) continue;
          if (p === freeTable) {
            const seat = life.seat;
            light(p, 402, 54, 7, "#4a2736b0");
            if (!cafe.seated && outline) {
              g.save();
              g.globalAlpha = tableHighlight ? 0.95 : 0.55;
              g.drawImage(outline, p - 49.5, 334.5, 99, 68);
              g.restore();
            }
            const dressed = cafe.seated && outfitAction("coffee");
            g.drawImage(seat, cafe.seated && !dressed ? seat.width / 2 : 0, 0, seat.width / 2, seat.height, p - 49, 335, 98, 67);
            const sipFrame = reducedMotion.matches ? 0 : cafe.sipFrame;
            if (dressed) {
              g.drawImage(dressed, sipFrame * 134, 0, 134, 206, p - 52, 336, 46, 72);
            }
            if (!dressed && cafe.sip && !reducedMotion.matches) {
              g.drawImage(life.sip, 10, 0, 146, 140, p - 49, 335, 36, 35);
            } else if (cafe.hasCoffee && !(dressed && sipFrame)) {
              g.drawImage(a.bench, 117, 196, 31, 22, p - 16, 357, 12, 9);
            }
            if (cafe.hasDessert) {
              g.fillStyle = "#fff0d1";
              g.fillRect(p + 1, 365, 15, 2);
              g.fillRect(p + 11, 361, 3, 4);
              g.fillStyle = "#653333";
              g.fillRect(p + 3, 358, 8, 7);
              g.fillStyle = "#f6b461";
              g.fillRect(p + 3, 362, 8, 1);
            }
            continue;
          }
          const h = 61 + (i % 2) * 3;
          const w = Math.round(h * sw / sh);
          const y = 399 + (i % 2) * 3;
          const phase = (cityTime + i * 2.1) % (6.5 + i * 0.45);
          const drinking = phase > 2 && phase < 3.5 && (p !== guestTable || cafe.guestCoffee);
          light(p, y, 60, 7, "#4a2736b0");
          g.save();
          g.translate(p, y);
          if (i > 2) g.scale(-1, 1);
          const sourceX = i % 3 * sw;
          g.drawImage(guests, sourceX, 0, sw, sh, -w / 2, -h, w, h);
          if (p === guestTable && !cafe.guestCoffee) {
            g.drawImage(guests, sourceX + sw * 0.38, sh * 0.54, sw * 0.1, sh * 0.08, -w * 0.16, -h * 0.59, w * 0.11, h * 0.1);
          }
          if (drinking) {
            // Only the upper half changes pose. Keep the chairs and feet anchored.
            const upper = Math.round(sh * 0.52);
            g.drawImage(guests, sourceX, sh, sw, upper, -w / 2, -h, w, h * upper / sh);
          }
          g.restore();
        }
        drawCityLife(g, life, cityTime, left, W, light, cafe);
      }
    } else if (beijing) {
      for (const p of c.lamps) {
        light(p, 339, 28, 6, "#100c29cc");
        prop(a.lamp, p, 341, 132);
        light(p + 10, 238, 30, 37, "#ffb85e55");
      }
      if (life) passingCar = drawCityLife(g, life, cityTime, left, W, light);
    } else if (patriki && life) {
      drawPatriki(g, life["patriki-people"], life["patriki-walk"], cityTime, left, W);
      drawPatrikiTraffic(g, life.luxury, life["patriki-cars"], cityTime, left, W, width, light, carTime);
    } else if (!winter && !chinatown) {
      for (const p of c.trees) {
        light(p, 397, 76, 12, "#160c28e0");
        prop(a.tree, p, 405, 258, p > 600);
      }
      for (const p of c.benches) {
        light(p, 389, 100, 11, "#120e2cdd");
        prop(a.bench, p, 389, 128);
      }
      for (const p of c.lamps) {
        light(p, 402, 39, 8, "#140d32ee");
        prop(a.lamp, p, 405, 214);
      }
    } else if (winter) {
      for (let i = 0; i < width; i += 686)
        g.drawImage(a.path, i, 312, 687, 141);
      if (home) garlands(reducedMotion.matches ? 0 : t);
      for (const p of home ? finale.trees : c.trees) {
        prop(a.tree, p, 391, 328, p > 600);
      }
      for (const p of home ? finale.benches : c.benches) {
        light(p, 395, 76, 9, "#171341bb");
        prop(a.bench, p, 398, p === finale.bench ? 70 : 58);
      }
      for (const p of home ? finale.lamps : c.lamps) {
        light(p, 395, 94, 22, "#ffca7088");
        light(p, 392, 27, 6, "#241543bb");
        prop(a.lamp, p, 394, 184);
        g.globalCompositeOperation = "lighter";
        for (const dx of [-18, 18]) light(p + dx, 242, 38, 39, "#ff87105f");
        g.globalCompositeOperation = "source-over";
      }
      if (home && spruce.naturalWidth) {
        const treeX = finale.tree;
        light(treeX, 395, 108, 20, "#ffb54788");
        prop(spruce, treeX, 391, 245);
        g.save();
        g.globalCompositeOperation = "lighter";
        const time = reducedMotion.matches ? 0 : t;
        g.globalAlpha = 0.72 + 0.26 * Math.sin(time * 2);
        light(treeX, 162, 32, 32, "#ffbc45");
        light(treeX, 162, 10, 10, "#fff1a2");
        // Ornament centres on the 293 × 400 tree artwork.
        const ornaments = [
          [166, 96], [139, 120], [110, 126], [91, 158], [172, 164],
          [213, 196], [86, 205], [117, 211], [181, 229], [151, 246],
          [78, 253], [52, 264], [144, 278], [216, 269], [47, 309],
          [102, 325], [195, 319], [251, 312], [54, 359], [173, 357],
        ];
        ornaments.forEach(([x, y], i) => {
          g.globalAlpha = 0.45 + 0.4 * Math.sin(time * 2.6 + i * 2.3);
          light(treeX + (x - 147) * 0.6125, 146 + y * 0.6125, 9, 9, "#ffb45c");
        });
        g.restore();
        if (souvenirs.naturalWidth) {
          const charms = treeCharms;
          const cell = souvenirs.width / charms.length;
          charms.forEach(({ x: dx, y: dy }, i) => {
            g.save();
            g.translate(treeX + dx, 146 + dy);
            g.rotate(Math.sin(time * 1.35 + i * 2) * 0.035);
            g.fillStyle = "#e9c679";
            g.fillRect(-0.5, -6, 1, 7);
            if (charmOutlines[i]) g.drawImage(charmOutlines[i], -21.5, -.5, 43, 43);
            g.drawImage(souvenirs, i * cell, 0, cell, souvenirs.height, -21, 0, 42, 42);
            g.restore();
          });
        }
      }
      light(c.mailbox, 396, 29, 6, "#241543cb");
      prop(a.box, c.mailbox, 397, 77);
    }
    const frame = steps
      ? [1, 2, 3, 4, 5, 6, 7, 4][Math.floor(steps / 10) % 8]
      : 0;
    const y =
      (patriki ? 430 : bangkok ? 420 : vienna ? 431 : life ? 425 : 404) +
      (steps ? Math.round(-Math.cos((steps * Math.PI) / 20)) : 0);
    const heroHeight = patriki ? 84 : bangkok ? 78 : 102;
    const heroWidth = Math.round((heroHeight * 66) / 102);
    idleTime = steps ? 0 : idleTime + dt;
    const breath = reducedMotion.matches ? 0 : (1 - Math.cos(idleTime * 2.3)) / 2;
    const lift = Math.round(breath * heroHeight / 34) / 2;
    animationTime += dt;
    const sourceX = Math.round((frame % 4) * 221.75) + 45;
    const sourceY = Math.floor(frame / 4) * 222 + 5;
    pixels.clearRect(0, 0, 134, 206);
    const outfit = outfitFrame(frame);
    pixels.drawImage(outfit?.image ?? a.hero, outfit?.x ?? sourceX, outfit ? 0 : sourceY, 134, 206, 0, 0, 134, 206);
    if (!outfit && !reducedMotion.matches) {
      // Keep the roots fixed and move the tips farther with each gust.
      const gust = 0.5 + 0.5 * Math.sin(animationTime * 3.1);
      for (let row = 24; row < 58; row++) {
        const offset = Math.round(gust * (row - 24) / 10);
        if (!offset) continue;
        pixels.clearRect(0, row, 56, 1);
        pixels.drawImage(a.hero, sourceX, sourceY + row, 56, 1, -offset, row, 56, 1);
      }
      if (winter) {
        for (let row = 56; row < 96; row++) {
          const offset = Math.round((row - 56) / 10 * (0.5 + 0.5 * Math.sin(animationTime * 3.1 - row * 0.03)));
          if (!offset) continue;
          pixels.drawImage(a.hero, sourceX + 82, sourceY + row, 52, 1, 82 + offset, row, 52, 1);
        }
      }
      const blink = animationTime % 4.7;
      if (blink > 3.4 && blink < 3.55) {
        const eyeX = winter ? 77 : 75;
        const eyeY = winter ? 21 : 22;
        pixels.drawImage(a.hero, sourceX + eyeX, sourceY + eyeY + 5, 6, 3, eyeX, eyeY, 6, 4);
        pixels.fillStyle = "#442b2b";
        pixels.fillRect(eyeX, eyeY + 2, 5, 1);
        pixels.fillRect(eyeX + 5, eyeY + 1, 1, 1);
      }
    }
    function drawHero() {
      const top = 1 - heroHeight;
      const x = -heroWidth / 2;
      if (!steps) {
        // Move the shoulders as a unit, absorbing the lift at the waist.
        const shoulder = Math.round(heroHeight * 65 / 206);
        const waist = Math.round(heroHeight * 105 / 206);
        g.drawImage(portrait, 0, 0, 134, 65, x, top - lift, heroWidth, shoulder);
        g.drawImage(portrait, 0, 65, 134, 40, x, top + shoulder - lift, heroWidth, waist - shoulder + lift);
        g.drawImage(portrait, 0, 105, 134, 101, x, top + waist, heroWidth, heroHeight - waist);
        return;
      }
      g.drawImage(portrait, x, top, heroWidth, heroHeight);
    }
    if (bangkok) {
      g.save();
      g.globalAlpha = 0.1;
      g.translate(x, y + 1);
      g.scale(face, -0.64);
      drawHero();
      g.restore();
    }
    if (bangkok && companionX !== undefined) {
      const feet = chinatown ? 418 - 8 * (1 - Math.abs(lead) / 52) : 420;
      light(companionX, feet + 1, 23, 5, "#171437d9");
      const sheet = bangkok["companion-walk"];
      const walking = chinatown && (steps || Math.abs(lead) < 52);
      const phase = walking ? 1 + Math.floor((steps + turnSteps) / 10) % 7 : 0;
      const size = sheet.width / 4;
      // Align each pose to the planted shoe without stretching the sprite.
      const sole = phase === 0 ? 311 : 307;
      const scale = 86 / 300;
      g.save();
      g.translate(Math.round(companionX * 2) / 2, Math.round(feet * 2) / 2);
      g.scale(chinatown ? face : -1, 1);
      g.drawImage(sheet, phase % 4 * size, Math.floor(phase / 4) * size,
        size, size, -size * scale / 2, -sole * scale, size * scale, size * scale);
      g.restore();
    }
    if (walk && life) {
      light(walk.x, 404, 18, 4, "#15132dc0");
      drawWatcher(g, life["riverside-watcher"], walk);
    }
    if (!cafe.seated) light(x, y + 1, heroWidth * 0.47, 5, "#171437d9");
    g.translate(Math.round(x * 2) / 2, y);
    g.scale(face, 1);
    if (walk?.smokingTime && life) {
      const sheet = life["riverside-smoke"];
      const phase = walk.smokingTime % 2.4;
      const pose = phase < 0.35 ? 0 : phase < 0.62 ? 1 : phase < 1.33 ? 2 : phase < 2.15 ? 3 : 0;
      const width = sheet.width / 4;
      const height = heroHeight * 1.04;
      const size = width * height / sheet.height;
      const dressed = outfitAction("smoke");
      if (dressed) {
        const progress = Math.max(0, Math.min(1, (phase - .15) / .55, (2.1 - phase) / .77));
        const frame = reducedMotion.matches ? 6 : Math.round(progress * 7);
        g.drawImage(dressed, frame * 134, 0, 134, 206, -heroWidth / 2, 1 - heroHeight, heroWidth, heroHeight);
      } else {
        g.drawImage(sheet, (reducedMotion.matches ? 2 : pose) * width, 0, width, sheet.height,
          -size / 2, -height + 2, size, height);
      }
      if (phase > 1.33) {
        const age = (phase - 1.33) / 1.07;
        for (let i = 0; i < 5; i++) {
          const drift = age - i * 0.08;
          if (drift <= 0) continue;
          g.globalAlpha = 0.48 * (1 - age);
          light(12 + drift * 38, -heroHeight + 13 - drift * 19 + Math.sin(drift * 8) * 3,
            5 + drift * 9, 4 + drift * 7, "#f4efff");
        }
      }
    } else if (resting && seated.naturalWidth) {
      prop(seated, 9, 0, 94);
    } else if (!cafe.seated && !agent?.active) drawHero();
    if (winter && !steps && !reducedMotion.matches) {
      // The exhale starts at the highest point of the breathing cycle.
      const age = (idleTime * 2.3 - Math.PI) / Math.PI;
      const phase = age % 2;
      if (phase > 0 && phase < 1) {
        const mouthY = 1 - (resting ? 94 : heroHeight) + 15 - lift;
        for (const delay of [0, 0.12, 0.24]) {
          const progress = phase - delay;
          if (progress <= 0) continue;
          const opacity = Math.min(1, progress * 9) * (1 - progress) ** 2;
          g.globalAlpha = opacity * 0.53;
          light(11 + progress * 23, mouthY - progress * 7,
            3 + progress * 10, 2 + progress * 6, "#edfaff");
        }
      }
    }
    g.restore();
    // Foreground trees move faster than the pavement.
    if (winter) {
      if (!patriki) {
        for (const p of [-180, 1590])
          if (!home || p < 0) prop(a.tree, p - left * 1.16, 516, 565, p > 0);
      }
      snow(true);
    } else if (vienna) {
      agent?.drawPoster(g, posterX - sx, x - left);
      prop(a.tree, -150 - left * 1.15, 460, 510);
      prop(a.tree, 1540 - left * 1.15, 460, 510, true);
      if (agent?.active) agent.draw(g, portrait, x - left, y, face, W);
    } else if (bangkok && !chinatown) {
      prop(a.tree, -180 - left * 1.15, 520, 410);
      prop(a.tree, 2110 - left * 1.15, 520, 410, true);
    }
    const scale = canvas.clientWidth / W;
    const toScreen = (worldX: number) => canvas.offsetLeft + (worldX - left) * scale;
    // The skyline scrolls more slowly than the street and its pedestrians.
    const hotspots = beijing
      ? points.beijing.map(point => ({ ...point, x: point.x - sx }))
      : riverside ? [
        { x: 365 - left, y: 282, width: 125, height: 88 },
        { x: 415 - shift, y: 94, width: 98, height: 148 },
        { x: 550 - shift, y: 282, width: 120, height: 56 },
        { x: 700 - shift, y: 252, width: 70, height: 220 },
        { x: stops[4].near - left, y: 270, width: 48, height: 72 },
        { x: magazine.x - left, y: 420, width: 48, height: 48 },
      ].map((point, i) => ({ ...point, name: stops[i]?.name ?? magazine.name })) : vienna ? [
        { name: "Витрина галереи", x: 690 - left, y: 231 },
        { name: poster, x: posterX - sx, y: posterY },
      ].map(point => ({ ...point, width: 42, height: 42 })) : [];
    return {
      guideX: toScreen(guideX),
      localX: toScreen(tour?.greeting.x ?? x),
      guideTop: 321 * scale,
      points: hotspots.map(point => ({
        ...point,
        x: canvas.offsetLeft + point.x * scale,
        y: point.y * scale,
        width: point.width * scale,
        height: point.height * scale,
      })),
      passingCar,
      tableX: toScreen(freeTable),
      heroX: toScreen(x),
      heroTop: (cafe.seated ? 335 : y - (resting ? 94 : heroHeight)) * scale,
      waiterX: toScreen(Math.round(cafe.waiterX) - (cafe.serving && cafe.pose === 2 ? 12 : 0)),
      waiterTop: (405 - (cafe.serving ? 82 : 80)) * scale,
      companionX: toScreen(companionX ?? x),
      cardX: toScreen(width - 38),
      letterX: toScreen(finale.letter),
      treeX: toScreen(finale.tree),
      scale,
      hotelX: toScreen(chinatown ? restaurant.x : hotel.x),
      hotelWidth: chinatown && bangkok ? restaurant.height * bangkok["yaowarat-terrace"].width / bangkok["yaowarat-terrace"].height * scale : bangkok ? hotel.height * bangkok.kempinski.width / bangkok.kempinski.height * scale : 0,
    };
  };
}
