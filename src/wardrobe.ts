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
