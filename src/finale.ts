import { playCharm, playSound, setCallAtmosphere, stopCharm } from "./wheel-sound";

// Sprite order in ornaments.webp. Coordinates are relative to the tree top.
export const treeCharms = [
  { x: -4, y: 54, city: "Москва", file: "moscow-intro", seconds: 7, offset: 8 },
  { x: -31, y: 101, city: "Бангкок", file: "bangkok-beat", seconds: 6 },
  { x: 28, y: 101, city: "Вена", file: "tram", seconds: 4 },
  { x: -40, y: 156, city: "Пекин", file: "beijing", seconds: 6 },
  { x: 29, y: 149, city: "Пхеньян", file: "korea", seconds: 6 },
];

const charms = document.querySelector<HTMLElement>("#charms")!;
for (const { x, y, city, file, seconds, offset } of treeCharms) {
  const button = document.createElement("button");
  button.setAttribute("aria-label", city);
  button.style.left = x + "px";
  button.style.top = y + "px";
  button.onpointerdown = event => {
    if (event.pointerType !== "mouse") playCharm(file, seconds, button, offset);
  };
  button.onclick = event => {
    if (event.detail === 0) playCharm(file, seconds, button, offset);
  };
  button.onpointerenter = event => {
    if (event.pointerType === "mouse") playCharm(file, seconds, button, offset, true);
  };
  button.onpointerleave = event => {
    if (event.pointerType === "mouse" && button.classList.contains("playing")) stopCharm();
  };
  charms.append(button);
}

export function positionCharms(visible: boolean, treeX: number, scale: number) {
  if (!visible && !charms.hidden) stopCharm();
  charms.hidden = !visible;
  if (visible) charms.style.transform = `translate(${treeX}px, ${146 * scale}px) scale(${scale})`;
}

import { savedMemories } from "./memories";

export const midnightThoughts = [
  "Ну вот и полночь…",
  "Надо бы загадать желание. А то вдруг и сбудется.",
  "Так, а желание обязательно должно быть одно?",
  "У меня вообще-то целый список. Новые страны, новые приключения…",
  "И желательно не в деревнях. И без моральных дилемм с морскими ежами.",
  "Хотя после этого года я уже ничему не удивлюсь.",
  "Блядь, времени-то почти не осталось!",
  "А, ладно. Пусть всё сбудется!",
];

const opening = [
  "Даша…",
  "Я хочу сыграть с тобой в одну игру.",
  "Так. Что это ещё за херня?",
  "Если вы из службы безопасности Сбербанка, то идите нахер. Я кладу трубку.",
  "Нет-нет-нет, стой! Тебе всего лишь нужно выбрать страну.",
  "В смысле?",
  "Семь стран. Одно колесо. Судьба решит, куда ты отправишься за приключениями в 2027 году.",
  "А, ну это ещё терпимо.",
];
const farewell = [
  "Ну что, эксперимент предлагаю продолжить уже в следующем году.",
  "Смотрю, культурная программа опять обещает быть насыщенной.",
  "Разумеется. И это мы ещё только начали.",
  "Ладно, Даш. У меня для тебя ещё кое-что есть.",
  "Что, ещё одно испытание?",
  "Нет, на этот раз просто подарок. С Новым годом!",
];

export const finaleKey = "five-stops:finale";
export function saveFinale(phase: string, country = "", line = 0) {
  try { localStorage.setItem(finaleKey, JSON.stringify({ phase, country, line })); } catch {}
}

export function loadFinale() {
  try {
    const saved = JSON.parse(localStorage.getItem(finaleKey) || "null");
    if (saved && ["bench", "ring", "call", "letter", "free", "discovered"].includes(saved.phase)) return saved;
  } catch {}
  return { phase: "", country: "", line: 0 };
}

export function createVideoCall(wheel: HTMLDialogElement, spin: HTMLButtonElement, openWheel: () => void, onComplete: () => void) {
  const incoming = document.querySelector<HTMLButtonElement>("#incoming")!;
  const phone = document.querySelector<HTMLDialogElement>("#video-call")!;
  const caller = phone.querySelector("#caller")!;
  const speech = phone.querySelector("p")!;
  const next = phone.querySelector("button")!;
  const memory = document.createElement("section");
  memory.className = "call-memory";
  speech.after(memory);
  let country = "";
  let line = 0;
  let waiting = false;
  let returnTimer: number | undefined;
  let pauseTimer: number | undefined;
  let ringTimer: number | undefined;
  let conversation: (string | HTMLElement)[] = opening;

  function reveal(destination: string) {
    country = destination;
    let experiment = false;
    try { experiment = Boolean(localStorage.getItem("five-stops:experiment")); } catch {}
    conversation = [
      "Ну что, Даша, нас ждёт " + country + "!",
      "Господи, ну конечно. Кто бы сомневался.",
      experiment ? "Кстати, помнишь наш эксперимент в Бангкоке?" : "Ну что, Даша, как тебе наше путешествие?",
      "Интересно, какие места и истории тебе запомнились за это путешествие.",
      ...savedMemories(),
      ...farewell,
    ];
    setCallAtmosphere(false);
  }

  function showLine() {
    saveFinale("call", country, line);
    const current = conversation[line];
    const last = line === conversation.length - 1;
    const dasha = country ? line === 1 || line === conversation.length - 5 || line === conversation.length - 2
      : [2, 3, 5, 7].includes(line);
    phone.classList.toggle("revealed", Boolean(country));
    caller.textContent = country ? "Сергей" : "Неизвестный абонент";
    memory.hidden = typeof current === "string";
    memory.replaceChildren(...(current instanceof HTMLElement ? [current] : []));
    speech.hidden = !memory.hidden;
    speech.textContent = typeof current === "string" ? (dasha ? "Даша: " : "") + current : "";
    next.textContent = last ? country ? "Завершить звонок" : "Испытать судьбу" : "Дальше";
    if (!phone.open) phone.showModal();
    clearTimeout(pauseTimer);
    const first = !country && line === 0;
    const pause = first ? 1800 : !country && line === 1 ? 900 : country && line === conversation.length - 4 ? 1200 : 0;
    next.disabled = Boolean(pause);
    if (first) speech.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, easing: "ease-in" });
    if (pause) pauseTimer = window.setTimeout(() => {
      next.disabled = false;
      next.focus();
    }, pause);
  }

  incoming.onclick = () => {
    clearInterval(ringTimer);
    incoming.hidden = true;
    setCallAtmosphere(true);
    showLine();
  };
  phone.oncancel = event => event.preventDefault();
  next.onclick = () => {
    if (line < conversation.length - 1) {
      line++;
      showLine();
    } else if (!country) {
      waiting = true;
      phone.close();
      openWheel();
    } else {
      phone.close();
      onComplete();
    }
  };
  wheel.onclose = () => {
    if (!waiting) return;
    clearTimeout(returnTimer);
    spin.disabled = false;
    waiting = false;
    showLine();
  };

  return {
    get open() { return phone.open; },
    positionIncoming(heroX: number, heroTop: number) {
      if (incoming.hidden) return;
      const margin = incoming.offsetWidth / 2 + 8;
      incoming.style.left = Math.max(margin, Math.min(innerWidth - margin, heroX)) + "px";
      incoming.style.top = heroTop - 20 + "px";
    },
    ring() {
      stopCharm();
      saveFinale("ring");
      incoming.hidden = false;
      incoming.focus();
      clearInterval(ringTimer);
      const chime = () => playSound("phone", 1);
      chime();
      ringTimer = window.setInterval(chime, 1900);
    },
    restore(destination: string, position: number) {
      if (destination) reveal(destination);
      else setCallAtmosphere(true);
      line = conversation[position] ? position : 0;
      showLine();
    },
    selected(destination: string) {
      if (!waiting) return;
      reveal(destination);
      line = 0;
      saveFinale("call", country);
      spin.disabled = true;
      returnTimer = window.setTimeout(() => wheel.close(), 1800);
    },
    reset() {
      clearInterval(ringTimer);
      clearTimeout(returnTimer);
      clearTimeout(pauseTimer);
      setCallAtmosphere(false);
      waiting = false;
      country = "";
      line = 0;
      conversation = opening;
      incoming.hidden = true;
      phone.close();
    },
  };
}
