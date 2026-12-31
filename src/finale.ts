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

const lines = [
  "Я хочу сыграть с тобой в игру.",
  "Давай узнаем, куда ты полетишь в 2027 году.",
  "Помнишь, мы хотели найти место, где будет хорошо по-другому? Кажется, теперь знаем, с чего начать.",
];

export function createVideoCall(wheel: HTMLDialogElement, spin: HTMLButtonElement, openWheel: () => void) {
  const incoming = document.querySelector<HTMLButtonElement>("#incoming")!;
  const phone = document.querySelector<HTMLDialogElement>("#video-call")!;
  const caller = phone.querySelector("#caller")!;
  const speech = phone.querySelector("p")!;
  const next = phone.querySelector("button")!;
  let line = 0;
  let waiting = false;
  let pending = false;

  function showLine() {
    const revealed = line === 2;
    phone.classList.toggle("revealed", revealed);
    caller.textContent = revealed ? "Видеозвонок" : "Неизвестный абонент";
    speech.textContent = lines[line];
    next.textContent = ["Дальше", "К колесу", "Завершить звонок"][line];
    if (!phone.open) phone.showModal();
  }

  incoming.onclick = () => {
    incoming.hidden = true;
    showLine();
  };
  next.onclick = () => {
    if (line === 0) {
      line++;
      showLine();
    } else if (line === 1) {
      waiting = true;
      phone.close();
      openWheel();
    } else {
      pending = false;
      phone.close();
    }
  };
  phone.onclose = () => {
    if (pending && !waiting && !phone.open) incoming.hidden = false;
  };
  let returnTimer: number | undefined;
  wheel.onclose = () => {
    if (!waiting) return;
    clearTimeout(returnTimer);
    if (line === 2) spin.disabled = false;
    waiting = false;
    showLine();
  };

  return {
    get open() { return phone.open; },
    ring() {
      pending = true;
      incoming.hidden = false;
      playSound("phone", 0.72);
    },
    selected() {
      if (!waiting) return;
      line = 2;
      spin.disabled = true;
      returnTimer = window.setTimeout(() => wheel.close(), 1800);
    },
    reset() {
      clearTimeout(returnTimer);
      pending = waiting = false;
      line = 0;
      incoming.hidden = true;
      phone.close();
    },
  };
}
