const assets = [
  "rio",
  "charger",
  "rio-cabin",
  "dubai",
  "sergey",
  "dasha",
  "chutes",
  "lagoon",
  "reef",
  "shark",
  "trail",
  "climb",
  "peak",
  "tokyo",
  "skyline",
  "tokyo-cabin",
  "smoke",
  "cloud",
] as const;
type Asset = (typeof assets)[number];

export function trailerArt(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d")!;
  const images = new Map<Asset, HTMLImageElement>();
  function load() {
    for (const name of assets) {
      if (images.has(name)) continue;
      const image = new Image();
      images.set(name, image);
      image.src = `./art/trailer/${name}.webp`;
    }
  }

  function sprite(name: Asset, x: number, y: number, width: number, angle = 0) {
    const image = images.get(name)!;
    const height = (width * image.height) / image.width;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.drawImage(image, -width / 2, -height / 2, width, height);
    g.restore();
  }

  // Coordinates are in the original 480 × 270 stage.
  function plate(name: Asset, zoom = 1, x = 0, y = 0) {
    const image = images.get(name)!;
    const scale = zoom * Math.max(480 / image.width, 270 / image.height);
    sprite(name, 240 + x, 135 + y, image.width * scale);
  }

  function cabin(name: Asset, zoom: number) {
    g.fillStyle = "#060609";
    g.fillRect(0, 0, 480, 270);
    sprite(name, 240, 135, 510 * zoom);
  }

  function shake(t: number, amount: number) {
    g.translate(amount * Math.sin(t * 53), amount * Math.cos(t * 47));
  }

  function rio(t: number, still: boolean) {
    if (t < 2) {
      const progress = still ? 0.6 : t / 2;
      plate("rio", 1.05);
      sprite(
        "charger",
        64 + 53 * progress,
        188 - 14 * progress,
        185 - 25 * progress,
        -0.09,
      );
    } else if (t < 6) {
      cabin("rio-cabin", 1 + (still ? 0 : (t - 2) * 0.015));
    } else {
      const jump = t - 6;
      // Stretch the apex of the jump, then accelerate out of frame.
      const p = still
        ? 0.5
        : (jump - 0.52 * Math.tanh((jump - 1.5) * 2.7) - 0.52) / 1.96;
      if (!still) shake(jump, 2.2 * Math.abs(p - 0.5));
      plate("rio", 1.08, -12 * p);
      const x = 124 + 410 * p;
      const y = 175 - 345 * p * (1 - p);
      const angle = (p - 0.5) * 0.64;
      if (!still) {
        g.globalAlpha = 0.2 * Math.abs(p - 0.5);
        sprite("charger", x - 21, y + 5, 148, angle);
        sprite("charger", x - 10, y + 2, 148, angle);
        g.globalAlpha = 1;
      }
      sprite("charger", x, y, 148, angle);
    }
  }

  // Bend the tips of the ponytail and the loose sleeves in the wind.
  function diver(
    name: "sergey" | "dasha",
    x: number,
    y: number,
    width: number,
    t: number,
  ) {
    const image = images.get(name)!;
    const height = (width * image.height) / image.width;
    g.save();
    g.translate(x, y);
    g.rotate(name === "sergey" ? 0.08 * Math.sin(t * 6) : -0.05);
    const strips = 32;
    for (let i = 0; i < strips; i++) {
      const u = i / strips;
      const wind = name === "dasha" ? Math.max(0, 1 - u * 3) : 0;
      const offset = wind * Math.sin(t * 15 + u * 12) * 5;
      const flutter = Math.sin(t * 19 + u * 20) * 0.008;
      const span = width * (1 + flutter);
      g.drawImage(
        image,
        0,
        u * image.height,
        image.width,
        image.height / strips,
        offset - span / 2,
        (u - 0.5) * height,
        span,
        height / strips + 0.5,
      );
    }
    g.restore();
  }

  function dubai(t: number, still: boolean) {
    if (t >= 5) {
      plate("chutes", 1 + (still ? 0 : (t - 5) * 0.04));
      return;
    }
    const time = still ? 0 : t;
    plate("dubai", 1 + time * 0.065);
    g.globalAlpha = 0.75;
    sprite("cloud", 65 - time * 32, 24 - time * 8, 164);
    sprite("cloud", 458 + time * 31, 192 + time * 24, 180);
    g.globalAlpha = 1;
    const width = 136 + time * 19;
    diver("sergey", 108, 130 + 7 * Math.sin(time * 5), width, time);
    diver("dasha", 372, 127 + 4 * Math.cos(time * 3), width, time);
  }

  function montage(t: number, still: boolean, shots: [Asset, Asset, Asset]) {
    const index = t < 2.5 ? 0 : t < 5 ? 1 : 2;
    const elapsed = t - index * 2.5;
    const zoom = still ? 1 : 1 + elapsed * 0.016;
    plate(shots[index], zoom);
    if (!still && index > 0 && elapsed < 0.3) {
      g.globalAlpha = 1 - elapsed / 0.3;
      plate(shots[index - 1], 1.04);
    }
  }

  function tokyo(t: number, still: boolean) {
    if (t < 2) {
      const p = still ? 0.5 : t / 2;
      plate("tokyo", 1.07);
      sprite("skyline", 154 + p * 102, 193, 204);
    } else if (t < 5) {
      cabin("tokyo-cabin", 1 + (still ? 0 : (t - 2) * 0.02));
    } else {
      const p = still ? 0.5 : (t - 5) / 4;
      if (!still) shake(t, 1.6);
      plate("tokyo", 1.25, 48 - 96 * p);

      const x = 83 + 470 * p;
      const y = 186 + 28 * Math.sin(p * Math.PI);
      const angle = -0.36 * Math.sin(p * Math.PI);
      g.globalAlpha = 0.85;
      sprite("smoke", x - 85 - 95 * p, y - 14, 240 + 190 * p);
      g.globalAlpha = 1;
      sprite("skyline", x, y, 196, angle);
      g.globalAlpha = 0.62;
      sprite("smoke", x - 133, y + 21, 178);
    }
  }

  function draw(index: number, t: number, still: boolean) {
    g.save();
    g.scale(canvas.width / 480, canvas.height / 270);
    if (index === 0) rio(t, still);
    if (index === 1) dubai(t, still);
    if (index === 2) montage(t, still, ["lagoon", "reef", "shark"]);
    if (index === 3) montage(t, still, ["trail", "climb", "peak"]);
    if (index === 4) tokyo(t, still);
    g.restore();
  }

  return {
    load,
    draw,
    failed: () =>
      assets.some((name) => {
        const image = images.get(name);
        if (image?.complete && !image.naturalWidth) {
          images.delete(name);
          return true;
        }
        return false;
      }),
    ready: () => assets.every((name) => images.get(name)?.naturalWidth),
  };
}
