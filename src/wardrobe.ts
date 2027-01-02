const outfits = {
  tuxedo: { name: "Смокинг", image: "agent.png", idle: 8 },
  taupe: { name: "Серо-бежевое", image: "taupe.png", idle: 0 },
  slate: { name: "Дымчато-синее", image: "slate.png", idle: 0 },
  // Keep the original save key for players who already bought this dress.
  olive: { name: "Винное ципао", image: "qipao.png", idle: 0 },
};
type Outfit = keyof typeof outfits;
const select = document.querySelector<HTMLSelectElement>("#wardrobe")!;
const images = new Map<string, HTMLImageElement>();

export const dresses = (["taupe", "slate", "olive"] as const).map(id => ({
  id,
  ...outfits[id],
}));

export function highlightWardrobe() {
  select.classList.remove("reminder");
  requestAnimationFrame(() => select.classList.add("reminder"));
}

export function ownsOutfit(id: Outfit) {
  return images.has(id);
}

export function unlockOutfit(id: Outfit) {
  if (images.has(id)) return;
  const image = new Image();
  image.src = "./art/" + outfits[id].image;
  images.set(id, image);
  select.add(new Option(outfits[id].name, id));
  select.hidden = false;
  try { localStorage.setItem("five-stops:outfit:" + id, "1"); } catch {}
}

try {
  for (const id of Object.keys(outfits) as Outfit[]) {
    if (localStorage.getItem("five-stops:outfit:" + id)) unlockOutfit(id);
  }
  const saved = localStorage.getItem("five-stops:wearing");
  if (saved && images.has(saved)) select.value = saved;
} catch {}

select.onchange = () => {
  try { localStorage.setItem("five-stops:wearing", select.value); } catch {}
};

export function wearWinterOutfit() {
  select.value = "";
  select.dispatchEvent(new Event("change"));
}

export function outfitFrame(frame: number) {
  const image = images.get(select.value);
  if (!image?.naturalWidth) return;
  return { image, x: 134 * (frame || outfits[select.value as Outfit].idle) };
}

export function resetWardrobe() {
  select.length = 1;
  select.hidden = true;
  images.clear();
  try {
    for (const id of Object.keys(outfits)) localStorage.removeItem("five-stops:outfit:" + id);
    localStorage.removeItem("five-stops:wearing");
  } catch {}
}

// Hand and elbow positions in the 134 × 206 wardrobe frames. Both gestures
// use the same far arm, so the near hand stays on the bag or in the pocket.
const reach = [
  [85, 85, 96, 98], [89, 83, 104, 85], [94, 78, 109, 71],
  [99, 74, 109, 55], [101, 69, 103, 44], [101, 65, 96, 37],
  [99, 63, 89, 33], [98, 62, 86, 32],
];
const actionSheets = new WeakMap<HTMLImageElement, Record<"smoke" | "coffee", HTMLCanvasElement>>();

function actionSheet(image: HTMLImageElement, idle: number, coffee: boolean, suit: boolean) {
  const sheet = document.createElement("canvas");
  sheet.width = reach.length * 134;
  sheet.height = 206;
  const g = sheet.getContext("2d")!;
  g.imageSmoothingEnabled = false;
  for (const [i, [elbowX, elbowY, handX, handY]] of reach.entries()) {
    g.save();
    g.translate(i * 134, 0);
    const arm = (color: string, width: number) => {
      g.beginPath();
      g.moveTo(80, 54);
      g.lineTo(elbowX, elbowY);
      g.lineTo(handX, handY);
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineJoin = g.lineCap = "round";
      g.stroke();
    };
    arm("#392b2d", 9);
    arm(suit ? "#302e3e" : "#d69b78", 6);
    const source = idle * 134;
    if (coffee) {
      // Bend the skirt/trousers over the knee, keeping the shoes below it.
      g.drawImage(image, source, 0, 134, 107, 0, 0, 134, 107);
      for (let row = 107; row < 206; row++) {
        const knee = Math.min(1, (row - 107) / 43);
        g.drawImage(image, source, row, 134, 1, Math.round(31 * knee),
          Math.round(107 + (row - 107) * .72), 134, 1);
      }
    } else {
      g.drawImage(image, source, 0, 134, 206, 0, 0, 134, 206);
    }
    g.fillStyle = "#edb790";
    g.fillRect(handX - 3, handY - 2, 7, 5);
    if (coffee) {
      if (i > 0) {
        g.fillStyle = "#dfd3bb";
        g.fillRect(handX, handY - 6, 12, 9);
        g.fillStyle = "#6f4832";
        g.fillRect(handX + 1, handY - 6, 10, 2);
      }
    } else {
      g.fillStyle = "#eee2cc";
      g.fillRect(handX + 2, handY - 2, 12, 2);
      g.fillStyle = "#ce7346";
      g.fillRect(handX + 13, handY - 2, 2, 2);
    }
    g.restore();
  }
  return sheet;
}

export function outfitAction(action: "smoke" | "coffee") {
  const id = select.value as Outfit;
  const image = images.get(id);
  if (!image?.naturalWidth) return;
  let sheets = actionSheets.get(image);
  if (!sheets) {
    const idle = outfits[id].idle;
    sheets = {
      smoke: actionSheet(image, idle, false, id === "tuxedo"),
      coffee: actionSheet(image, idle, true, id === "tuxedo"),
    };
    actionSheets.set(image, sheets);
  }
  return sheets[action];
}
