import { route, moscow, bangkok, vienna, beijing, pyongyang } from "./city";

const questions: Record<string, string> = {
  [moscow.id]: "Что тебе понравилось на Патриках?",
  [bangkok.id]: "Что тебе понравилось в Бангкоке? Ради чего ты бы вернулась?",
  [vienna.id]: "Что тебе больше всего запомнилось?",
  [beijing.id]: "Что тебя здесь удивило?",
  [pyongyang.id]: "Что тебе хотелось бы узнать об этом месте ещё?",
};

const key = (id: string) => "five-stops:memory:" + id;
const memories = new Map<string, string>();
for (const id of Object.keys(questions)) {
  try {
    const text = localStorage.getItem(key(id))?.trim();
    if (text) memories.set(id, text);
  } catch {}
}

export function resetMemories() {
  memories.clear();
  for (const id of Object.keys(questions)) {
    try {
      localStorage.removeItem(key(id));
    } catch {}
  }
}

export function savedMemories() {
  return route.filter(city => memories.has(city.id)).map(city => {
    const card = document.createElement("figure");
    const image = new Image();
    image.src = "./art/" + city.art.card;
    image.alt = "";
    const title = document.createElement("figcaption");
    title.textContent = city.name;
    const text = document.createElement("div");
    text.textContent = memories.get(city.id)!;
    card.append(image, title, text);
    return card;
  });
}

export const recollection = (id: string) => memories.get(id);
export const question = (id: string) => questions[id];

export function editMemory(id: string, done: () => void) {
  const editor = document.querySelector<HTMLElement>("#memory")!;
  const field = editor.querySelector("textarea")!;
  const [save, skip, turn] = editor.querySelectorAll("button");
  const sheet = editor.closest("#card-sheet")!;
  const front = sheet.querySelector("figure")!;
  editor.hidden = false;
  front.inert = true;
  const dialog = editor.closest("dialog")!;
  dialog.classList.add("writing");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animation = sheet.animate(
    [{ transform: "rotateY(0deg)" }, { transform: "rotateY(180deg)" }],
    reduced ? 0 : 650,
  );
  animation.onfinish = () => {
    if (dialog.open && !editor.hidden) field.focus({ preventScroll: true });
  };
  editor.querySelector("label")!.textContent = question(id);
  field.value = memories.get(id) ?? "";
  skip.textContent = memories.has(id) ? "Отмена" : "Пропустить";
  turn.onclick = () => {
    animation.cancel();
    field.blur();
    const preview = sheet.animate(
      [{ transform: "rotateY(180deg)" }, { transform: "rotateY(0deg)" }],
      reduced ? 0 : 650,
    );
    const back = dialog.querySelector<HTMLButtonElement>("#flip-card")!;
    back.textContent = "К записи";
    back.hidden = false;
    editor.inert = true;
    back.onclick = () => {
      back.hidden = true;
      editor.inert = false;
      preview.reverse();
      preview.finished.then(() => {
        if (dialog.open && !editor.hidden && !editor.inert) field.focus({ preventScroll: true });
      }).catch(() => {});
    };
    preview.onfinish = () => {
      if (editor.inert) back.focus();
    };
    preview.effect!.updateTiming({ fill: "forwards" });
    const cleanup = () => {
      preview.cancel();
      editor.inert = false;
    };
    dialog.addEventListener("close", cleanup, { once: true });
    back.addEventListener("click", () => {
      preview.finished.then(cleanup).catch(() => {});
    }, { once: true });
  };
  skip.onclick = done;
  save.onclick = () => {
    const text = field.value.trim();
    if (text) memories.set(id, text);
    else memories.delete(id);
    try {
      if (text) localStorage.setItem(key(id), text);
      else localStorage.removeItem(key(id));
    } catch {}
    done();
  };
  field.onkeydown = event => event.stopPropagation();
  field.onkeyup = event => event.stopPropagation();
  const viewport = window.visualViewport;
  if (!viewport) return;
  function resize() {
    if (!dialog.open || editor.hidden) return;
    dialog.style.maxHeight = viewport!.height * 0.96 + "px";
    const keyboardOpen = viewport!.height < window.innerHeight - 80;
    dialog.classList.toggle("keyboard", keyboardOpen);
    dialog.style.top = keyboardOpen ? viewport!.offsetTop + "px" : "";
    dialog.style.bottom = keyboardOpen ? "auto" : "";
    if (document.activeElement === field) field.scrollIntoView({ block: "nearest" });
  }
  viewport.addEventListener("resize", resize);
  viewport.addEventListener("scroll", resize);
  const observer = new MutationObserver(() => {
    if (dialog.open && !editor.hidden) return;
    observer.disconnect();
    viewport.removeEventListener("resize", resize);
    viewport.removeEventListener("scroll", resize);
    dialog.style.removeProperty("max-height");
    dialog.style.removeProperty("top");
    dialog.style.removeProperty("bottom");
    dialog.classList.remove("keyboard");
  });
  observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
  observer.observe(editor, { attributes: true, attributeFilter: ["hidden"] });
  resize();
}
