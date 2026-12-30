// Wheel centres and rim radii in each sprite's local pixel coordinates.
type Wheel = [x: number, y: number, radius: number];
type Axles = [Wheel, Wheel];

const cars: Axles[] = [
  [
    [92, 155, 23],
    [294, 155, 23],
  ],
  [
    [80, 155, 23],
    [293, 155, 23],
  ],
  [
    [74, 155, 23],
    [286, 155, 23],
  ],
  [
    [101, 154, 24],
    [309, 154, 24],
  ],
  [
    [89, 154, 24],
    [305, 154, 24],
  ],
  [
    [85, 155, 24],
    [303, 155, 24],
  ],
];
const luxury: Axles[] = [
  [
    [98, 131, 25],
    [391, 131, 25],
  ],
  [
    [100, 132, 26],
    [369, 132, 26],
  ],
  [
    [103, 131, 27],
    [362, 131, 27],
  ],
];
const transit: Axles[] = [
  [
    [154, 243, 18],
    [300, 243, 18],
  ],
  [
    [117, 232, 20],
    [340, 232, 20],
  ],
];

// Full tyre radii in the 480px-wide Patriki frames.
const patrikiAxles: Axles[] = [
  [[120, 166, 39], [385, 166, 39]],
  [[130, 166, 38], [368, 166, 38]],
  [[98, 133, 34], [392, 133, 34]],
  [[99, 133, 34], [369, 133, 34]],
  [[103, 130, 37], [361, 130, 37]],
];

export function spinCarRims(
  g: CanvasRenderingContext2D,
  frame: number,
  classic: boolean,
  distance: number,
) {
  const model = classic ? frame : frame + 2;
  const spokes = [10, 12, 12, 20, 5][model];
  for (const [x, y, radius] of patrikiAxles[model]) {
    g.save();
    g.translate(x, y);
    g.scale(radius, radius);
    const disc = (r: number, color: string) => {
      g.fillStyle = color;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
    };
    disc(1, "#121117");
    disc(0.92, "#302e37");
    disc(0.80, "#17161c");
    disc(0.74, "#c4b8a6");
    disc(0.66, "#2b2931");
    disc(0.52, "#555058");
    if (model === 0 || model === 4) {
      g.fillStyle = "#af3432";
      g.fillRect(0.34, -0.25, 0.16, 0.5);
    }
    g.rotate(distance / radius);
    g.fillStyle = "#d8ccbc";
    const spokeWidth = model === 3 ? 0.045 : 0.10;
    for (let i = 0; i < spokes; i++) {
      g.rotate(2 * Math.PI / spokes);
      g.fillRect(-spokeWidth / 2, -0.68, spokeWidth, 0.53);
    }
    const hub = model === 1 ? 0.42 : model === 2 ? 0.29 : 0.17;
    disc(hub, "#d1c6b8");
    disc(hub * 0.78, model === 4 ? "#ffc34f" : "#514b50");
    g.restore();
  }
}
const scooters: Axles[] = [
  [
    [55, 220, 24],
    [216, 220, 24],
  ],
  [
    [57, 219, 24],
    [216, 219, 24],
  ],
  [
    [56, 222, 23],
    [211, 222, 23],
  ],
  [
    [55, 215, 24],
    [211, 215, 24],
  ],
  [
    [48, 215, 24],
    [203, 215, 24],
  ],
  [
    [52, 216, 24],
    [213, 216, 24],
  ],
];
const tukBlue: Axles = [
  [65, 101, 12],
  [209, 101, 12],
];
const tukRed: Axles = [
  [64, 97, 12],
  [212, 97, 12],
];

export function rollWheels(
  g: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  kind: "cars" | "scooters" | "tuk-blue" | "tuk-red" | "luxury" | "transit",
  frame: number,
  scale: number,
  distance: number,
) {
  const bike = kind === "scooters";
  const axles = {
    cars: cars[frame],
    luxury: luxury[frame],
    transit: transit[frame],
    scooters: scooters[frame],
    "tuk-blue": tukBlue,
    "tuk-red": tukRed,
  }[kind];
  const sx = frame < 0 ? 0 : ((frame % 3) * sheet.width) / 3;
  const sy = frame < 0 ? 0 : (Math.floor(frame / 3) * sheet.height) / 2;
  for (const [index, [x, y, radius]] of axles.entries()) {
    const tuk = frame < 0;
    const gold = kind === "tuk-blue";
    const metal = gold ? "#f5ba3e" : "#c7c5ce";
    const rim = tuk ? 10.5 : radius - 1;
    g.save();
    g.translate(x, y);
    function disc(r: number, color: string) {
      g.fillStyle = color;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
    }
    // The tyre stays on the original silhouette. Build the rim from clean circles.
    disc(radius + 1, "#17151d");
    disc(rim, metal);
    disc(rim - (tuk ? 1.4 : 2.6), gold ? "#a76a17" : "#555460");
    disc(rim - (tuk ? 2.5 : 4), "#27252d");
    g.save();
    const rollingRadius = kind === "transit" ? radius + 11 : radius + 8;
    g.rotate(distance / (rollingRadius * scale));
    const spokes = tuk ? 8 : bike ? 5 : kind === "transit" ? 6 : 10;
    for (let i = 0; i < spokes; i++) {
      g.rotate((2 * Math.PI) / spokes);
      g.fillStyle = metal;
      if (tuk) {
        g.fillRect(-1.2, -rim + 1, 2.4, rim - 1);
      } else {
        g.fillRect(-1.7, -rim + 2, 3.4, rim - 2);
        g.fillStyle = "#787685";
        g.fillRect(0.5, -rim + 2, 1.2, rim - 2);
      }
    }
    if (kind === "transit") {
      g.fillStyle = "#ffdd9a";
      g.fillRect(-2, -rim, 4, 4);
    }
    g.restore();
    disc(tuk ? 4.2 : 6, metal);
    disc(tuk ? 2.3 : 3.5, "#27242c");
    if (tuk && index === 1) {
      // The fork attaches to the hub and never rotates with the spokes.
      g.lineCap = "round";
      for (const [width, color] of [
        [5, "#30252a"],
        [3, "#9d9290"],
        [1, "#f5e5cc"],
      ] as const) {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(-5.5, -14);
        g.lineTo(0, 0);
        g.stroke();
      }
      disc(2, "#625656");
    } else if (bike) {
      // Keep the original fork and muffler in front of the moving spokes.
      const start = index === 0 ? -radius : -14;
      const width = index === 0 ? radius * 2 : 20;
      g.save();
      g.beginPath();
      g.arc(0, 0, radius + 1, 0, Math.PI * 2);
      g.clip();
      g.drawImage(
        sheet,
        sx + x + start,
        sy + y - radius,
        width,
        radius + 5,
        start,
        -radius,
        width,
        radius + 5,
      );
      g.restore();
    }
    g.restore();
  }
}
