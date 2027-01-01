import { playCharm, playSound } from "./wheel-sound";

// Sprite order in ornaments.webp. Coordinates are relative to the tree top.
export const treeCharms = [
  { x: -4, y: 54, city: "Москва", file: "moscow-finale", seconds: 7 },
  { x: -31, y: 101, city: "Бангкок", file: "macarena", seconds: 6 },
  { x: 28, y: 101, city: "Вена", file: "tram", seconds: 4 },
  { x: -40, y: 156, city: "Пекин", file: "beijing", seconds: 6 },
  { x: 29, y: 149, city: "Пхеньян", file: "korea", seconds: 6 },
];

const charms = document.querySelector<HTMLElement>("#charms")!;
for (const { x, y, city, file, seconds } of treeCharms) {
  const button = document.createElement("button");
  button.setAttribute("aria-label", city);
  button.style.left = x + "px";
  button.style.top = y + "px";
  button.onclick = () => playCharm(file, seconds, button);
  button.onpointerenter = event => {
    if (event.pointerType === "mouse") playCharm(file, seconds, button);
  };
  charms.append(button);
}

export function positionCharms(visible: boolean, treeX: number, scale: number) {
  charms.hidden = !visible;
  if (visible) charms.style.transform = `translate(${treeX}px, ${146 * scale}px) scale(${scale})`;
}

import { savedMemories } from "./memories";

const lines = [
  "Ну что, помнишь наш эксперимент в Бангкоке?",
  "Интересно, какие места и истории тебе запомнились за это путешествие.",
  "А теперь моя очередь. Помнишь, я обещал найти место, где тебе будет хорошо?",
  "Давай начнём с выбора страны.",
];
const wheelLine = lines.length - 1;
const resultLine = lines.length;
export function createVideoCall(wheel: HTMLDialogElement, spin: HTMLButtonElement, openWheel: () => void, onComplete: () => void) {
  const incoming = document.querySelector<HTMLButtonElement>("#incoming")!;
  const phone = document.querySelector<HTMLDialogElement>("#video-call")!;
  let country = "";
  const speech = phone.querySelector("p")!;
  const next = phone.querySelector("button")!;
  let line = 0;
  let cards: HTMLElement[] = [];
  const memory = document.createElement("section");
  memory.className = "call-memory";
  speech.after(memory);
  let waiting = false;
  let pending = false;

  function showLine() {
    phone.classList.toggle("revealed", line === resultLine);
    phone.querySelector("#caller")!.textContent = line === resultLine ? "Сергей" : "Неизвестный абонент";
    memory.hidden = !cards.length;
    memory.replaceChildren(...cards.slice(0, 1));
    speech.hidden = !memory.hidden;
    speech.textContent = line === resultLine
      ? country + "! Ну что, Даша, готова к новым приключениям?"
      : line === 0 && !localStorage.getItem("five-stops:experiment")
        ? "Ну что, Даша, как тебе наше путешествие?"
        : lines[line];
    next.textContent = line === resultLine ? "Завершить звонок" : line === wheelLine ? "К колесу" : "Дальше";
    if (!phone.open) phone.showModal();
  }

  incoming.onclick = () => {
    incoming.hidden = true;
    showLine();
  };
  next.onclick = () => {
    if (line < wheelLine) {
      if (cards.length) cards.shift();
      else {
        line++;
        if (line === 2) cards = savedMemories();
      }
      showLine();
    } else if (line === wheelLine) {
      waiting = true;
      phone.close();
      openWheel();
    } else {
      pending = false;
      phone.close();
      onComplete();
    }
  };
  phone.onclose = () => {
    if (pending && !waiting && !phone.open) {
      incoming.hidden = false;
      incoming.focus();
    }
  };
  let returnTimer: number | undefined;
  wheel.onclose = () => {
    if (!waiting) return;
    clearTimeout(returnTimer);
    if (line === resultLine) spin.disabled = false;
    waiting = false;
    showLine();
  };

  return {
    get open() { return phone.open; },
    ring() {
      pending = true;
      incoming.hidden = false;
      incoming.focus();
      playSound("phone", 0.72);
    },
    selected(destination: string) {
      if (!waiting) return;
      country = destination;
      line = resultLine;
      spin.disabled = true;
      returnTimer = window.setTimeout(() => wheel.close(), 1800);
    },
    reset() {
      clearTimeout(returnTimer);
      pending = waiting = false;
      line = 0;
      cards = [];
      incoming.hidden = true;
      phone.close();
    },
  };
}
