import { question, editMemory, resetMemories, recollection } from "./memories";
import { playGodBar } from "./god-bar";
import { godArrival, godEntrance, chinatownWelcome, restaurantArrival, playRestaurant, restaurant } from "./chinatown";
import { createMagazine, magazine } from "./korea";
import { createTrailer } from "./trailer";
import { createVideoCall, positionCharms, midnightThoughts, loadFinale, saveFinale, finaleKey } from "./finale";
import { LocalGreeting, greetingStop, localGreeting, welcome, farewell, stops, visitStop, SmokeWalk, smokeBreak, secondGuideThought, kitchenLines, phoneLines, returnQuestion, returnAnswer } from "./pyongyang";
import "./style.css";
import { BeijingWalk } from "./beijing";
import { createVaso } from "./vaso";
import { startGodSound, stopGodSound, startTerraceSound, stopTerraceSound, stopVasoSound, startVasoSound } from "./wheel-sound";

let evening = 0;
function saveEvening(step: number) {
  evening = Math.max(evening, step);
  try { localStorage.setItem("five-stops:evening", String(evening)); } catch {}
}
import { createCafe, freeTable } from "./cafe";
import { loadCityLife } from "./city-life";
import { createArrival } from "./arrival";
import { startIntro, pauseIntro, resetIntro, fadeSound, startBeijing, stopBeijing, startCityMusic, stopCityMusic } from "./wheel-sound";
import { resetVienna } from "./vienna";
import { createGallery } from "./gallery";
import { resetWardrobe, unlockOutfit, wearWinterOutfit } from "./wardrobe";
import { Agent, poster, posterReach } from "./agent";
import { snowfallWalk } from "./wheel-sound";
import { prepareSound, playSound, stopSound, toggleSound, startJazz, stopJazz, startMoscow, stopMoscow, midnightCount, startStreet, stopStreet } from "./wheel-sound";
import { route, pyongyang, finale } from "./city";
import { createScene } from "./scene";
import { hotel, loadBangkokArt } from "./bangkok";

const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const dialog = get<HTMLDialogElement>("#postcard");
const letter = get<HTMLDialogElement>("#home-letter");
const action = get("#action");
const trailer = get<HTMLDialogElement>("#sequel");
const treeLetter = get("#tree-letter");
const walkOn = get("#walk-on");
const cover = get<HTMLDialogElement>("#cover");
const booking = get<HTMLDialogElement>("#booking-phone");
const bookingAlert = get<HTMLButtonElement>("#booking-alert");
import { sportsPosition } from "./patriki";
import { introLines, playPrologue } from "./prologue";
import { showDisclaimer } from "./disclaimer";
const memories = [
  [
    "Кто бы мог подумать, что за один год столько всего случится? Столько новых мест, знакомств, воспоминаний…",
  ],
  [
    "От Бангкока я ничего особенного не ждала. А как же мне там понравилось!",
    "Вспоминаю, как всё вышло из-под контроля, и до сих пор улыбаюсь.",
    "А Вена — это вообще отдельная история. Столько всего ещё осталось посмотреть.",
  ],
  [
    "И кто бы мог подумать, что я так влюблюсь в Пекин?",
    "А в Пхеньяне меня удивила тишина на набережной.",
    "Интересно, сколько ещё в мире мест, куда я и не думала поехать, а мне там так понравится?",
  ],
];
const coffee = get("#coffee");
const cafeMenu = get<HTMLDialogElement>("#cafe-menu");
const gallery = createGallery(get<HTMLDialogElement>("#gallery"));
const agent = new Agent();
const table = get<HTMLButtonElement>("#coffee-table");
const godRoom = get<HTMLDialogElement>("#god-bar");
const rooftop = get<HTMLDialogElement>("#restaurant");
let terraceAudio = false;
const sound = get<HTMLButtonElement>("#sound");
let coverTrack: HTMLAudioElement | undefined;
["#phone", "#booking-phone", "#video-call"].forEach(selector => {
  const button = document.createElement("button");
  button.className = "phone-sound";
  button.onclick = () => sound.click();
  get(selector).append(button);
});
function updateSoundButtons(enabled: boolean) {
  const buttons = document.querySelectorAll<HTMLButtonElement>(
    "#sound, #cover-sound, .phone-sound, .restaurant-sound, .god-sound, .vaso-sound, .modal-sound"
  );
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(enabled));
    button.textContent = enabled ? "🔊 Выключить" : "🔇 Включить";
    button.setAttribute("aria-label", enabled ? "Выключить звук" : "Включить звук");
  }
}
function addSoundButton(panel: HTMLElement) {
  if (panel === letter) return;
  if (panel.querySelector("#cover-sound, .phone-sound, .restaurant-sound, .god-sound, .vaso-sound, .modal-sound")) return;
  const button = document.createElement("button");
  button.className = "modal-sound";
  button.type = "button";
  button.onclick = () => sound.click();
  panel.append(button);
  updateSoundButtons(sound.getAttribute("aria-pressed") === "true");
}
new MutationObserver(() => {
  document.querySelectorAll<HTMLElement>("dialog[open], #disclaimer").forEach(addSoundButton);
}).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] });
updateSoundButtons(true);
sound.onclick = () => {
  const enabled = toggleSound();
  if (!enabled) coverTrack?.pause();
  if (document.querySelector("#disclaimer, #prologue")) {
    updateSoundButtons(enabled);
    return;
  }
  if (index === 0 && !finished) {
    if (enabled) startIntro();
    else pauseIntro();
  }
  const cityId = route[index].id;
  if (enabled && (cityId === "vienna" || cityId === "pyongyang")) startCityMusic(cityId);
  if (route[index].id === "bangkok") {
    if (bar.open) {
      if (enabled) startJazz();
    } else if (rooftop.open) {
      if (enabled && terraceAudio) startTerraceSound();
      else stopTerraceSound();
    } else if (godRoom.open) {
      if (enabled) startGodSound();
      else stopGodSound();
    } else if (get<HTMLDialogElement>("#vaso").open) {
      if (enabled) startVasoSound();
      else stopVasoSound();
    } else if (enabled) startStreet();
  }
  if (route[index].id === "beijing") {
    if (enabled) startBeijing();
    else stopBeijing();
  }
  updateSoundButtons(enabled);
};
const journey = get<HTMLDialogElement>("#journey");
const wheel = get("#wheel");
const spin = get<HTMLButtonElement>("#spin");
const result = get("#result");
const countries = [
  { name: "Китай", flag: "cn" },
  { name: "Япония", flag: "jp" },
  { name: "Южная Корея", flag: "kr" },
  { name: "Тайвань", flag: "tw" },
  { name: "Таиланд", flag: "th" },
  { name: "Вьетнам", flag: "vn" },
  { name: "Филиппины", flag: "ph" },
];
const sector = 360 / countries.length;
let rotation = 0;
countries.forEach((country, i) => {
  const label = document.createElement("span");
  const flag = document.createElement("canvas");
  flag.width = 40;
  flag.height = 30;
  const image = new Image();
  image.onload = () => flag.getContext("2d")!.drawImage(image, 0, 0, 40, 30);
  image.src = `./art/${country.flag}.svg`;
  flag.setAttribute("role", "img");
  flag.setAttribute("aria-label", country.name);
  flag.title = country.name;
  flag.addEventListener("pointerenter", () => {
    if (!spin.disabled) result.textContent = country.name;
  });
  flag.addEventListener("pointerleave", (event) => {
    if (!spin.disabled && event.pointerType === "mouse") result.textContent = winner;
  });
  flag.addEventListener("pointerup", (event) => {
    if (!spin.disabled && event.pointerType !== "mouse") result.textContent = country.name;
  });
  label.append(flag);
  label.style.transform = `rotate(${i * sector}deg)`;
  wheel.append(label);
  for (let pin = 0; pin < 4; pin++) {
    const peg = document.createElement("i");
    peg.style.transform = `rotate(${(i + pin / 4 - 0.5) * sector}deg)`;
    wheel.append(peg);
  }
});
let winner = "";
function openWheel() {
  prepareSound();
  release();
  journey.showModal();
}
let awaitingLetter = false;
const videoCall = createVideoCall(journey, spin, openWheel, () => {
  saveFinale("letter");
  awaitingLetter = true;
  treeLetter.hidden = false;
  treeLetter.focus();
  playSound("bell", 0.35, 1.5);
});
get("#wheel-close").onclick = () => journey.close();
journey.addEventListener("close", stopSound);
spin.onclick = async () => {
  if (spin.disabled) return;
  prepareSound();
  stopSound();
  spin.disabled = true;
  result.textContent = "";
  const selected = Math.floor(Math.random() * countries.length);
  const target = (360 - selected * sector) % 360;
  const end = rotation + 5 * 360 + (target - rotation % 360 + 360) % 360;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const timing = { duration: 5100, easing: "cubic-bezier(.15,.58,.17,1)" };
    const pegAngle = sector / 4;
    const ticks = [];
    const count = Math.round((end - rotation) / pegAngle);
    for (let i = 0; i <= count; i++) {
      const offset = i / count;
      ticks.push({ offset, transform: "rotate(0deg)" });
      if (i < count)
        ticks.push({ offset: offset + 0.38 / count, transform: "rotate(17deg)" });
    }
    const needle = get(".needle").animate(ticks, timing);
    const animation = wheel.animate(
      [{ transform: `rotate(${rotation}deg)` }, { transform: `rotate(${end}deg)` }],
      timing,
    );
    let lastPeg = 0;
    function checkPeg() {
      const progress = animation.effect?.getComputedTiming().progress;
      if (progress == null || animation.playState === "finished") return;
      const peg = Math.floor(progress * count + 0.5);
      if (peg > lastPeg && journey.open) playSound("click");
      lastPeg = peg;
      requestAnimationFrame(checkPeg);
    }
    requestAnimationFrame(checkPeg);
    const cancelSpin = () => {
      animation.cancel();
      needle.cancel();
    };
    journey.addEventListener("close", cancelSpin);
    const completed = await animation.finished.then(() => true, () => false);
    journey.removeEventListener("close", cancelSpin);
    if (!completed || !journey.open) {
      result.textContent = winner;
      spin.disabled = false;
      return;
    }
  }
  rotation = target;
  wheel.style.transform = `rotate(${rotation}deg)`;
  winner = countries[selected].name;
  result.textContent = winner;
  if (journey.open) playSound("bell");
  spin.textContent = "Крутить ещё раз";
  spin.disabled = false;
  videoCall.selected(winner);
};
const door = get<HTMLButtonElement>("#vaso-entry");
const bar = get<HTMLDialogElement>("#firefly");
const toast = get<HTMLButtonElement>("#toast");
const caption = get(".bar-caption");
const fireflyCard = get<HTMLImageElement>(".firefly-card");
const fireflyLines = [
  ["Сергей", "Ну что, Даша, продолжаем нашу скромную культурную программу?"],
  ["Даша", "Мне нравится твоё понимание скромности."],
  ["Австриец", "За скромность!"],
];
const afterToast = [
  ["Даша", "А вы, кстати, по какому поводу сегодня так красиво выбрались?"],
  ["Австрийка", "Решили устроить себе романтический вечер."],
  ["Сергей", "Судя по всему, вечер получился немного насыщеннее, чем вы планировали."],
  ["Австриец", "И это прекрасно!"],
  ["Даша", "А вы вообще давно живёте в Бангкоке?"],
  ["Даша", "А расскажите, как вообще сейчас живётся в Австрии?"],
  ["Австриец", "А вам самим где комфортнее всего жить?"],
  ["Даша", "Нет, подожди, вот с этим я не совсем согласна."],
  ["Сергей", "Мы же вроде сюда джаз послушать пришли."],
  ["Даша", "Подожди, мы ещё не закончили!"],
  ["Австриец", "Кажется, мы сегодня обсудили вообще всё."],
  ["Даша", "Ну, это мы ещё не до всех тем добрались."],
  ["Сергей", "Спасибо вам за классную компанию! А мы, пожалуй, ещё в одно место заедем."],
  ["Австрийка", "Было очень приятно познакомиться!"],
  ["Даша", "Взаимно! Отличный получился вечер."],
];
const boroski = get<HTMLDialogElement>("#boroski");
const boroskiLines = [
  ["Сергей", "А вот и мой любимый бар в мире. Здесь, кстати, нет меню. Просто говоришь бармену, чего хочешь."],
  ["Даша", "Крепкого и без лишних вопросов."],
  ["Сергей", "Здесь как раз можно спокойно выпить и поговорить."],
  ["Даша", "Отлично. Мы как раз не закончили обсуждать Европу и ситуацию в России."],
];
const beforeBar = [
  "Так, а куда мы теперь?",
  "Покажу тебе ещё одну жемчужину Бангкока. Один из моих любимых баров.",
  "И чем он хорош?",
  "Мне кажется, если бы ты жила здесь, он вполне мог бы стать твоим домашним баром.",
  "Ну, давай проверим.",
];
const afterBar = [
  "Ну что, угадал с баром?",
  "Да, вот если бы я жила в Бангкоке, это определённо был бы мой домашний бар.",
  "Отлично. Значит, на сегодня моя миссия выполнена.",
  "А завтра какая программа?",
  "Завтра покажу тебе совсем другой Бангкок.",
  "Заинтриговал.",
];
let fireflyLine = 0;
const roomImage = get(".bar-room");
const clock = get(".bar-clock");
const times = [1305, 1340, 1385, 1425, 1450, 1475];
const rewindAfter = new Map([[5, 0], [6, 1], [7, 2], [9, 4]]);
const topics = [
  "Австрия и налоги",
  "Тем временем: особенности жизни в Азии",
  "Россия, Европа, свобода слова",
  "Преимущества и недостатки жизни в разных странах",
];
let rewindFrame = 0;
let clockAnimation: Animation | undefined;

function animateClock(duration: number) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const stage = roomImage.parentElement!.getBoundingClientRect();
  const face = clock.getBoundingClientRect();
  const dx = stage.left + stage.width / 2 - face.left - face.width / 2;
  const dy = stage.top + stage.height / 2 - face.top - face.height / 2;
  const scale = Math.min(5, stage.width * 0.76 / face.width, stage.height * 0.45 / face.height);
  const center = `translate(${dx}px, ${dy}px) scale(${scale})`;
  clockAnimation = clock.animate([
    { transform: "none", easing: "ease-in-out" },
    { transform: center, offset: 0.18 },
    { transform: center, offset: 0.82, easing: "ease-in-out" },
    { transform: "none" },
  ], duration);
}
function showTime(minutes: number) {
  clock.textContent = [Math.floor(minutes / 60) % 24, minutes % 60]
    .map(value => String(value).padStart(2, "0")).join(":");
}
function rewind(step: number) {
  const duration = 2800;
  const start = performance.now();
  animateClock(duration);
  roomImage.classList.add("rewinding");
  const topic = topics[step + 1];
  caption.textContent = "⏩ ×" + [2, 4, 8, 8, 8][step] + (topic ? " · " + topic : "");
  playSound("rewind", 0.18);
  function frame(now: number) {
    const progress = Math.min(1, (now - start) / duration);
    showTime(Math.round(times[step] + (times[step + 1] - times[step]) * progress));
    if (progress < 1) {
      rewindFrame = requestAnimationFrame(frame);
      return;
    }
    rewindFrame = 0;
    clockAnimation?.cancel();
    roomImage.classList.remove("rewinding");
    if (step === 2) rewind(3);
    else {
      fireflyLine++;
      showFireflyLine();
    }
  }
  rewindFrame = requestAnimationFrame(frame);
}
function showFireflyLine() {
  const lines = toast.disabled ? afterToast : fireflyLines;
  clock.hidden = !toast.disabled || fireflyLine < 5;
  if (!clock.hidden) {
    const step = fireflyLine === 8 ? 4 : rewindAfter.get(fireflyLine) ?? 5;
    showTime(times[step]);
    if (step === 0) caption.dataset.topic = topics[0];
    else delete caption.dataset.topic;
  }
  showBarLine(caption, lines[fireflyLine]);
}
function showBarLine(caption: HTMLElement, [speaker, text]: string[]) {
  const name = document.createElement("strong");
  name.textContent = speaker;
  caption.replaceChildren(name, text);
}
function advanceFirefly() {
  if (rewindFrame) return;
  const step = rewindAfter.get(fireflyLine);
  if (toast.disabled && step !== undefined) {
    delete caption.dataset.topic;
    return rewind(step);
  }
  fireflyLine++;
  if (!toast.disabled && fireflyLine === fireflyLines.length) {
    caption.textContent = "";
    toast.hidden = false;
    toast.focus();
    return;
  }
  if (toast.disabled && fireflyLine === afterToast.length) return bar.close();
  showFireflyLine();
}
function bindBarDialogue(panel: HTMLDialogElement, caption: HTMLElement, advance: () => void) {
  caption.onkeydown = event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!event.repeat) advance();
    }
  };
  panel.addEventListener("click", event => {
    if (event.target instanceof Element && event.target.closest("button")) return;
    if (panel.open) {
      caption.focus({ preventScroll: true });
      advance();
    }
  });
}
bindBarDialogue(bar, caption, () => {
  if (toast.hidden) advanceFirefly();
});
door.style.top = (hotel.bottom - hotel.height) / 450 * 100 + "%";

const fireflyExit = get<HTMLButtonElement>("#firefly .venue-exit");
let finishedFirefly = false;
try { finishedFirefly = localStorage.getItem("five-stops:firefly") === "1"; } catch {}
fireflyExit.onclick = () => {
  toast.disabled = false;
  bar.close();
};
bar.oncancel = event => {
  event.preventDefault();
  if (!fireflyExit.hidden) fireflyExit.click();
};
function openFirefly() {
  fireflyExit.hidden = !(finishedFirefly || evening >= 3);
  if (!evening) return;
  release();
  get(".bar-room").classList.remove("toasting");
  if (!toast.disabled) fireflyLine = 0;
  toast.hidden = true;
  caption.textContent = "";
  fireflyCard.hidden = !toast.disabled;
  bar.showModal();
  stopStreet();
  startJazz();
  showFireflyLine();
  caption.focus();
};
toast.onclick = () => {
  saveEvening(2);
  fireflyCard.src = "./art/" + route[index].art.card;
  fireflyCard.hidden = false;
  playSound("glass");
  get(".bar-room").classList.add("toasting");
  toast.disabled = true;
  toast.hidden = true;
  fireflyLine = 0;
  showFireflyLine();
  caption.focus();
};
bar.addEventListener("close", () => {
  cancelAnimationFrame(rewindFrame);
  clockAnimation?.cancel();
  rewindFrame = 0;
  roomImage.classList.remove("rewinding");
  stopJazz();
  startStreet();
});
const hint = get("#hint");
const collection = get("#collection");
const returnAlbum = get("#return-album");
const visit = get<HTMLButtonElement>("#visit");
const nextCity = get<HTMLButtonElement>("#next-city");
const held = new Set<string>();
const release = () => held.clear();
const collected = new Set<string>();
let index = 0;
let finished = false;
try {
  for (const city of route) {
    if (localStorage.getItem("five-stops:" + city.id) === "1")
      collected.add(city.id);
  }
  evening = Math.max(collected.has("bangkok") ? 2 : 0, Number(localStorage.getItem("five-stops:evening")) || 0);
  finished = collected.size === route.length && localStorage.getItem("five-stops:home") === "1";
  const saved = localStorage.getItem("five-stops:stop");
  const stop = route.findIndex((city) => city.id === saved);
  if (
    stop > 0 &&
    route.slice(0, stop).every((city) => collected.has(city.id))
  ) {
    index = stop;
  }
} catch {}
const count = () => (get("#album b").textContent = collected.size + "/5");
count();
function showCard(card: (typeof route)[number], message: string) {
  get("#memory").hidden = true;
  get("#edit-note").hidden = true;
  get("#saved-note").hidden = true;
  dialog.classList.remove("reading", "turned");
  get("#flip-card").hidden = true;
  get("#postcard").classList.remove("writing");
  get("#album-restart").hidden = true;
  collection.hidden = true;
  returnAlbum.hidden = true;
  const img = get<HTMLImageElement>("figure img");
  img.src = "./art/" + card.art.card;
  img.alt = "Открытка · " + card.name;
  get("figcaption").hidden = false;
  get("figcaption").textContent = card.name;
  get("#postcard p").textContent = recollection(card.id) ?? (card.id === "bangkok" ? "" : message);
  get("figure").inert = false;
  get("figure").hidden = false;
}
function openDialog(title: string) {
  release();
  get("#postcard h2").hidden = !title;
  get("#postcard h2").textContent = title;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
let destinationIndex = -1;
const travelHint = get("#travel-hint");
function setDestination(target: number) {
  destinationIndex = target;
  nextCity.hidden = true;
  visit.hidden = target < 0 || target === index;
  travelHint.hidden = visit.hidden;
  if (!visit.hidden) {
    const label = "Перейти в город " + route[target].name;
    visit.setAttribute("aria-label", label);
    visit.title = label;
    travelHint.textContent = "Нажми на открытку, чтобы продолжить путешествие";
  }
}
const album = get("#album");
const albumTip = get("#album-tip");
let finishTutorial: (() => void) | undefined;
function readCard(city: (typeof route)[number]) {
  showCard(city, city.message);
  setDestination(-1);
  get("#close").hidden = get("#back").hidden = false;
  const flip = get("#flip-card");
  const pencil = get("#edit-note");
  const saved = get("#saved-note");
  const note = recollection(city.id);
  saved.textContent = note ?? "Здесь можно оставить своё воспоминание.";
  saved.hidden = false;
  saved.inert = true;
  dialog.classList.add("reading");
  flip.hidden = false;
  flip.textContent = "Перевернуть";
  pencil.hidden = false;
  get("#postcard p").textContent = "";
  flip.onclick = () => {
    const turned = dialog.classList.toggle("turned");
    get("figure").inert = turned;
    saved.inert = !turned;
    flip.textContent = turned ? "К открытке" : "Перевернуть";
  };
  pencil.onclick = () => {
    showCard(city, city.message);
    get("#postcard p").textContent = "";
    editMemory(city.id, () => readCard(city));
  };
  returnAlbum.hidden = false;
  openDialog("Мои открытки");
}
function showAlbum() {
  get("#back").hidden = get("#close").hidden = false;
  get("#edit-note").hidden = true;
  get("#memory").hidden = true;
  get("#saved-note").hidden = true;
  dialog.classList.remove("reading", "turned");
  get("#flip-card").hidden = true;
  get("#postcard").classList.remove("writing");
  collection.replaceChildren();
  const cards = route.filter((city) => collected.has(city.id));
  collection.hidden = !cards.length;
  get("#album-restart").hidden = !cards.length;
  get("figure").hidden = true;
  get("figure").inert = false;
  returnAlbum.hidden = true;
  setDestination(-1);
  get("#postcard p").textContent = cards.length
    ? "Нажми на открытку, чтобы вернуться в город."
    : "Пройди до правого края улицы и открой светящуюся открытку.";
  for (const city of cards) {
    const tile = document.createElement("div");
    const card = document.createElement("button");
    const image = new Image();
    image.src = "./art/" + city.art.card;
    image.alt = "";
    const current = city === route[index];
    const faces = document.createElement("span");
    faces.className = "album-faces";
    faces.append(image);
    card.append(faces, city.name + (current ? " · Здесь" : " ↗"));
    card.setAttribute("aria-current", String(current));
    card.onclick = () => current ? dialog.close() : visitCity(route.indexOf(city));
    const memory = document.createElement("span");
    memory.textContent = recollection(city.id) ?? (city.message);
    faces.append(memory);
    tile.append(card);
    if (question(city.id)) {
      const edit = document.createElement("button");
      edit.textContent = "✎";
      edit.title = "Изменить надпись";
      edit.setAttribute("aria-label", "Изменить надпись · " + city.name);
      edit.onclick = () => readCard(city);
      tile.append(edit);
    }
    collection.append(tile);
  }
  openDialog("Мои открытки");
}
let visitCity: (destination: number) => void;
returnAlbum.onclick = showAlbum;
album.onclick = () => {
  if (!finishTutorial) return showAlbum();
  const next = finishTutorial;
  finishTutorial = undefined;
  albumTip.hidden = true;
  next();
};
get("#back").onclick = get("#close").onclick = () => dialog.close();
window.addEventListener("blur", release);
const tourActions = get("#tour-actions");
const guide = get("#guide");
guide.onclick = () => {
  tourActions.hidden = !tourActions.hidden;
  guide.setAttribute("aria-expanded", String(!tourActions.hidden));
  release();
};
const offline = get("#offline");
const offlineLine = get("#offline-line");
const phone = get("#phone");
let tourLines: string[] = [];
const beijingWalk = new BeijingWalk(release);
window.addEventListener("keydown", (e) => {
  if (!get("#curtain").hidden || document.querySelector("#disclaimer")) return;
  if (get<HTMLDialogElement>("#korea").open || agent.active || gallery.open || beijingWalk.open || cafeMenu.open || document.querySelector("#prologue")) return;
  if (godRoom.open || rooftop.open || get<HTMLDialogElement>("#vaso").open || cover.open || journey.open || videoCall.open || trailer.open || letter.open || bar.open || dialog.open || booking.open || e.repeat || e.ctrlKey || e.metaKey) return;
  if (document.body.classList.contains("finale-locked")) {
    if (e.code === "KeyE" && awaitingLetter) treeLetter.click();
    else if (e.code === "KeyE" && !walkOn.hidden) walkOn.click();
    else if (e.code === "KeyE" && !get("#incoming").hidden) get("#incoming").click();
    return;
  }
  if (!offline.hidden) {
    if (e.code === "KeyE") offlineLine.click();
    return;
  }
  if (route[index].id === "bangkok" && e.code === "KeyE" && tourLines.length) {
    get("#midnight").click();
    return;
  }
  if (route[index].id === "vienna" && e.code === "KeyE") {
    if (tourLines.length) get("#midnight").click();
    else if (!coffee.hidden) coffee.click();
    else if (document.querySelector("[data-poster].near:not([hidden]):not(:disabled)"))
      get("[data-poster]").click();
    else if (!action.hidden) action.click();
    else if (!table.hidden) table.click();
    else document.querySelector<HTMLButtonElement>("[data-point]:not([hidden])")?.click();
    return;
  }
  if (route[index] === pyongyang && e.code === "KeyE") {
    if (tourLines.length) get("#midnight").click();
    else if (!action.hidden) action.click();
    else if (document.querySelector("[data-magazine].near:not([hidden])")) get("[data-magazine]").click();
    else if (!guide.hidden) guide.click();
    return;
  }
  if (e.code === "KeyE" && route[index].id === "beijing" && beijingWalk.phrase) {
    get("#midnight").click();
    return;
  }
  if (e.code === "KeyE" && !get("#boutique").hidden && action.hidden) {
    get("#boutique").click();
    return;
  }
  if (e.code === "KeyE" && index === 0 && !finished && action.hidden && !get("#midnight").hidden) {
    get("#midnight").click();
    return;
  }
  if (["ArrowRight", "ArrowLeft", "KeyA", "KeyD"].includes(e.code))
    held.add(e.code);
  if (e.code === "KeyE" && !table.hidden && action.hidden) table.click();
  else if (e.code === "KeyE" && !coffee.hidden) coffee.click();
  if (e.code === "KeyE" && !action.hidden) action.click();
  else if (e.code === "KeyE" && !treeLetter.hidden) treeLetter.click();
  if (e.code === "KeyE" && action.hidden) {
    if (!get("#vaso-entry").hidden) get("#vaso-entry").click();
    else if (!bookingAlert.hidden) bookingAlert.click();
  }
});
window.addEventListener("keyup", (e) => held.delete(e.code));
document.querySelectorAll<HTMLButtonElement>("nav button").forEach((el, i) => {
  const code = "touch" + i;
  el.addEventListener("pointerdown", (e) => {
    el.setPointerCapture(e.pointerId);
    held.add(code);
  });
  el.addEventListener("lostpointercapture", () => held.delete(code));
});
async function loadCity(city: (typeof route)[number], home = false) {
  const art = {} as Record<keyof typeof city.art, HTMLImageElement>;
  const life = await loadCityLife(city.id === "moscow" && !home ? "patriki" : city.id);
  const extra = city.id === "bangkok" ? await loadBangkokArt() : undefined;
  await Promise.all(
    (Object.keys(city.art) as (keyof typeof art)[]).map(async (key) => {
      if (city.id === "beijing" && key === "tree") return;
      const image = new Image();
      const openingSky = city.id === "moscow" && !home && key === "sky";
      image.src = "./art/" + (openingSky ? "malaya-bronnaya.webp" : city.art[key]);
      await image.decode();
      art[key] = image;
    }),
  );
  return createScene(get<HTMLCanvasElement>("canvas"), city, art, extra, life);
}
async function run() {
  let draw: Awaited<ReturnType<typeof loadCity>>;
  let x = 0,
    face = 1,
    steps = 0,
    last = performance.now();
  const cafe = createCafe(cafeMenu, speak);
  let approachingPoster = false;
  let companionX: number | undefined;
  let endingEvening = false;
  async function showEveningTitle(title: string) {
    release();
    traveling = true;
    curtain.style.background = "black";
    await fadeTo(true);
    if (boroski.open) boroski.close();
    curtain.textContent = title;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500;
    await curtain.animate([{ color: "transparent" }, { color: getComputedStyle(curtain).color }], duration).finished;
    await new Promise(resolve => setTimeout(resolve, 1700));
  }
  async function returnToStreet() {
    await fadeTo(false);
    curtain.textContent = "";
    curtain.style.removeProperty("background");
    release();
    traveling = false;
  }
  const boroskiCaption = get("#boroski .bar-caption");
  let boroskiLine = 0;
  const boroskiExit = get<HTMLButtonElement>("#boroski .venue-exit");
  boroskiExit.onclick = () => {
    boroski.close();
    endingEvening = false;
    release();
    startStreet();
  };
  async function finishBoroski() {
    await showEveningTitle("Несколько коктейлей и философских дискуссий спустя…");
    speak(afterBar, async () => {
      await showEveningTitle("Следующий вечер. Chinatown");
      endingEvening = false;
      saveEvening(3);
      enterChinatown();
      await returnToStreet();
    });
    await returnToStreet();
  }
  bindBarDialogue(boroski, boroskiCaption, () => {
    if (traveling) return;
    boroskiLine++;
    if (boroskiLine === boroskiLines.length) void finishBoroski();
    else showBarLine(boroskiCaption, boroskiLines[boroskiLine]);
  });
  boroski.oncancel = event => {
    event.preventDefault();
    if (!traveling && !boroskiExit.hidden) boroskiExit.click();
  };
  bar.addEventListener("close", () => {
    if (route[index].id !== "bangkok" || !toast.disabled || fireflyLine !== afterToast.length) return;
    finishedFirefly = true;
    try { localStorage.setItem("five-stops:firefly", "1"); } catch {}
    toast.disabled = false;
    endingEvening = true;
    arrival.finish();
    release();
    companionX = x + 52;
    face = 1;
    speak(beforeBar, async () => {
      await showEveningTitle("J. Boroski");
      boroskiExit.hidden = evening < 3;
      boroskiLine = 0;
      showBarLine(boroskiCaption, boroskiLines[0]);
      boroski.style.opacity = "0";
      boroski.showModal();
      boroskiCaption.focus();
      await returnToStreet();
    });
  });
  let visitedGod = false;
  try { visitedGod = localStorage.getItem("five-stops:god") === "1"; } catch {}
  get(".god-sound").onclick = () => sound.click();
  let greetedAtGod = false;
  let greetedAtRestaurant = false;
  function enterChinatown() {
    greetedAtGod = false;
    greetedAtRestaurant = false;
    if (evening === 3 && !visitedGod) speak(chinatownWelcome);
    if (evening >= 4) visitedGod = true;
    x = visitedGod ? godEntrance.x + 86 : 94;
    companionX = x + 52;
    face = 1;
    steps = 0;
    get("header small").textContent = "Следующий вечер. Chinatown";
    get("canvas").setAttribute("aria-label", "Прогулка по Chinatown с Сергеем");
  }
  function setChinatownDoor(atBar: boolean) {
    const label = atBar ? "Войти в G.O.D." : "Войти в ресторан";
    if (door.getAttribute("aria-label") === label) return;
    door.setAttribute("aria-label", label);
    door.querySelector("span")!.textContent = label;
  }
  let awardBangkok: () => void;
  let pendingDestination = -1;
  get(".restaurant-sound").onclick = () => sound.click();
  const room = get<HTMLDialogElement>("#vaso");
  get(".vaso-sound").onclick = () => sound.click();
  const vaso = createVaso(room, () => saveEvening(1), async (firefly) => {
    if (traveling) return;
    traveling = true;
    await fadeTo(true);
    stopVasoSound();
    room.close();
    if (firefly) openFirefly();
    else startStreet();
    await fadeTo(false);
    traveling = false;
  });
  door.onclick = () => {
    if (door.hidden || tourLines.length) return;
    void enterVenue(evening >= 3 && nearGod());
  };
  function nearGod() {
    return Math.abs(x - godEntrance.x) <= 75;
  }
  async function enterVenue(openGod = false) {
    if (traveling) return;
    traveling = true;
    release();
    if (evening >= 3) {
      await fadeTo(true);
      stopStreet();
      if (openGod) {
        get(".god-sound").textContent = sound.textContent;
        get(".god-sound").setAttribute("aria-pressed", sound.getAttribute("aria-pressed") ?? "true");
        try {
          await playGodBar(godRoom, async () => { startGodSound(); await fadeTo(false); }, visitedGod);
          await fadeTo(true);
          visitedGod = true;
          try { localStorage.setItem("five-stops:god", "1"); } catch {}
          x = godEntrance.x + 86;
          face = 1;
          companionX = x + 52;
        } catch {
          hint.textContent = "Не удалось открыть G.O.D. Попробуй ещё раз.";
          hint.hidden = false;
        } finally {
          stopGodSound();
          if (godRoom.open) godRoom.close();
          startStreet();
          await fadeTo(false);
          traveling = false;
        }
        return;
      }
      get(".restaurant-sound").textContent = sound.textContent;
      get(".restaurant-sound").setAttribute("aria-pressed", sound.getAttribute("aria-pressed") ?? "true");
      let completedRestaurant = false;
      try {
        completedRestaurant = await playRestaurant(rooftop, () => fadeTo(false), () => {
          terraceAudio = true;
          startTerraceSound();
        }, evening >= 4);
        await fadeTo(true);
        rooftop.close();
        if (completedRestaurant) {
          saveEvening(4);
          try { localStorage.setItem("five-stops:experiment", "1"); } catch {}
        }
      } catch {
        if (rooftop.open) rooftop.close();
        hint.textContent = "Не удалось загрузить ресторан. Попробуй ещё раз.";
        hint.hidden = false;
      } finally {
        stopTerraceSound();
        terraceAudio = false;
        await fadeTo(false);
        startStreet();
        traveling = false;
        if (completedRestaurant) awardBangkok();
      }
      return;
    }
    try {
      await Promise.all([fadeTo(true), vaso.load()]);
    } catch {
      hint.textContent = "Не удалось открыть VASO. Попробуй ещё раз.";
      hint.hidden = false;
      await fadeTo(false);
      traveling = false;
      return;
    }
    x = hotel.x;
    stopStreet();
    room.style.opacity = "0";
    room.inert = true;
    room.showModal();
    vaso.enter(evening >= 1);
    startVasoSound();
    await fadeTo(false);
    traveling = false;
    room.inert = false;
    room.focus();
  }
  table.onclick = coffee.onclick = () => {
    release();
    cafe.interact();
    x = freeTable;
    hint.hidden = true;
  };
  let walkingHome = false;
  let resting = false;
  let discovered = false;
  let thoughtUntil = 0;
  walkOn.onclick = () => {
    if (!resting) return;
    resting = false;
    thoughtUntil = 0;
    walkOn.hidden = true;
    speech.hidden = true;
    document.body.classList.remove("at-bench");
    release();
    videoCall.ring();
  };
  let stage = 0;
  let midnightTime = 0;
  const counter = get("#strike");
  const patrikiMiddle = (route[0].start + route[0].width - 76) / 2;
  let introStep = 0;
  let carTime = 0;
  let aside = "";
  let asideUntil = 0;
  let phoneApproach = false;
  const ticketPending = () => introStep < 4 || phoneApproach;
  let choosingDirection = false;
  let ringAt = 0;
  const speech = get<HTMLButtonElement>("#midnight");
  const line = get("#midnight span");
  const arrival = createArrival(speech);
  function nextIntro(now: number) {
    aside = introLines[introStep++];
    asideUntil = now + (introStep === 2 ? 5500 : 3200);
  }

  const directions = get("#directions");
  const reply = get<HTMLButtonElement>("#direction-reply");
  const ticketTitle = get("#ticket-title");
  const ticket = get(".boarding-pass");
  const [stay, returnToPhuket, fly] = directions.querySelectorAll("button");
  let replyTimer = 0;
  let selected = stay;
  function showDirections() {
    clearTimeout(replyTimer);
    reply.hidden = true;
    directions.hidden = false;
    selected.focus();
  }
  function decline(button: HTMLButtonElement, text: string) {
    selected = button;
    directions.hidden = true;
    reply.textContent = text;
    reply.hidden = false;
    reply.focus();
    replyTimer = window.setTimeout(showDirections, 3200);
  }
  stay.onclick = () => decline(stay, "Ну нет, я же собиралась сделать этот год интереснее");
  returnToPhuket.onclick = () => decline(returnToPhuket, "Опять пальмы? Нет, спасибо");
  reply.onclick = showDirections;
  fly.onclick = () => {
    directions.hidden = true;
    booking.close();
    ringAt = performance.now() + 1000;
  };
  booking.oncancel = (event) => {
    if (!ticket.hidden) return;
    event.preventDefault();
    if (!reply.hidden) showDirections();
  };
  bookingAlert.onclick = () => {
    release();
    ticketTitle.hidden = ticket.hidden = false;
    booking.showModal();
    bookingAlert.hidden = true;
  };
  get("#booking-close").onclick = () => booking.close();
  booking.onclose = () => {
    if (ticket.hidden || !phoneApproach) return;
    phoneApproach = false;
    document.body.classList.remove("phone-approach");
    aside = "Что ж, острова я посмотрела. Время начать изучать азиатские мегаполисы. И, пожалуй, начну я, наверное, со столицы Таиланда, Бангкока";
    asideUntil = performance.now() + 10500;
  };
  let onTourEnd: (() => void) | undefined;
  const issue = createMagazine(speak);
  const visited = new Set<number>();
  const smoke = get("#smoke-break");
  const kitchen = get("#kitchen");
  let smokeWalk = new SmokeWalk();
  let greeting = new LocalGreeting();
  let phoneStep = 0;

  smoke.onclick = () => speak(smokeBreak, () => smokeWalk.begin(x));
  kitchen.onclick = () => speak(kitchenLines);
  get("#tourism").onclick = () => speak(visitStop(stops.length - 1, visited));
  get("#buy-souvenir").onclick = () => speak([
    "Даша: Можно купить что-нибудь на память?",
    "Гид: Конечно. Как насчёт значка с башней идей чучхе?",
    "Даша: Беру. Будет напоминать о ценных указаниях.",
  ], () => {
    get("#buy-souvenir").textContent = "Значок куплен";
    get<HTMLButtonElement>("#buy-souvenir").disabled = true;
  });
  get("#tour-phone").onclick = () => {
    release();
    tourActions.hidden = action.hidden = true;
    for (const marker of markers) marker.disabled = true;
    phoneStep = 0;
    offlineLine.replaceChildren();
    appendPhoneLine();
    offline.hidden = phone.hidden = false;
    offlineLine.focus();
  };
  function appendPhoneLine() {
    const message = document.createElement("span");
    message.textContent = phoneLines[phoneStep];
    message.className = message.textContent.startsWith("Гид:") ? "answer" : "prompt";
    offlineLine.append(message);
    offlineLine.scrollTop = offlineLine.scrollHeight;
  }
  offlineLine.onclick = () => {
    phoneStep++;
    if (phoneStep < phoneLines.length) appendPhoneLine();
    else offline.hidden = phone.hidden = true;
  };

  let sayingFarewell = false;
  function finishTour(done: () => void) {
    sayingFarewell = true;
    speak([...farewell, returnQuestion, returnAnswer(issue.picked)], () => {
      sayingFarewell = false;
      done();
    });
  }
  let streetLineTime = 0;
  function speak(lines: string[], done?: () => void) {
    if (route[index].id !== "bangkok") release();
    streetLineTime = 0;
    tourActions.hidden = true;
    tourLines = [...lines];
    onTourEnd = done;
    for (const marker of markers) marker.disabled = true;
  }
  speech.onclick = () => {
    if (tourLines.length) {
      streetLineTime = 0;
      tourLines.shift();
      if (!tourLines.length) {
        speech.hidden = true;
        const done = onTourEnd;
        onTourEnd = undefined;
        done?.();
      }
      return;
    }
    if (route[index].id === "beijing") {
      beijingWalk.skip();
      speech.hidden = true;
    }
    else if (arrival.active) arrival.skipLine();
    else if (aside) asideUntil = 0;

  };
  document.addEventListener("click", (event) => {
    if (traveling || !(event.target instanceof Element)) return;
    if (event.target.closest("dialog, nav, #sound, .phone-sound, #album, #midnight, #offline-line")) return;
    if (!event.target.closest("#guide, #tour-actions")) tourActions.hidden = true;
    if (!offline.hidden) {
      offlineLine.click();
    } else if (arrival.active) {
      arrival.skipLine();
    } else if (!speech.disabled && (tourLines.length || !speech.hidden ||
      (route[index].id === "beijing" && beijingWalk.phrase))) {
      speech.click();
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }, true);
  const markers: HTMLButtonElement[] = [];
  let traveling = false;
  const curtain = get("#curtain");
  async function fadeTo(dark: boolean) {
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : dark ? 650 : 850;
    const target = dark ? 1 : 0;
    fadeSound(1 - target, duration);
    curtain.hidden = false;
    const start = performance.now();
    await new Promise<void>((resolve) => {
      function frame(now: number) {
        const progress = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
        const opacity = dark ? progress : 1 - progress;
        curtain.style.opacity = String(opacity);
        if (godRoom.open) godRoom.style.opacity = String(1 - opacity);
        if (rooftop.open) rooftop.style.opacity = String(1 - opacity);
        if (room.open) room.style.opacity = String(1 - opacity);
        if (boroski.open) boroski.style.opacity = String(1 - opacity);
        dialog.style.opacity = String(1 - opacity);
        dialog.style.setProperty("--shade", String(1 - opacity));
        if (progress < 1) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
    if (!dark) {
      curtain.hidden = true;
      dialog.style.removeProperty("opacity");
      dialog.style.removeProperty("--shade");
    }
  }
  let dialogVersion = 0;
  dialog.addEventListener("close", () => dialogVersion++);
  async function travel(destination: number) {
    if (endingEvening || traveling || !route[destination]) return;
    if (destination === 0 && collected.size === route.length) prepareSound();
    traveling = true;
    const version = dialogVersion;
    const valid = () => version === dialogVersion && dialog.open;
    visit.disabled = nextCity.disabled = true;
    try {
      const arrivingHome = destination === 0 && collected.size === route.length && (route[index] === pyongyang || !finished);
      const scene = await loadCity(route[destination], arrivingHome || finished);
      if (!valid()) return;
      await fadeTo(true);
      if (!valid()) return;
      draw = scene;
      if (arrivingHome) finished = true;
      index = destination;
      try {
        if (arrivingHome) localStorage.setItem("five-stops:home", "1");
        localStorage.setItem("five-stops:stop", route[index].id);
      } catch {}
      finishTutorial = undefined;
      dialog.close();
      pendingDestination = -1;

      nextCity.hidden = true;
      enterCity();

      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    } catch {
      const error = "Не удалось загрузить город. Попробуй ещё раз.";
      get("#postcard p").textContent = error;
    } finally {
      if (!curtain.hidden) await fadeTo(false);
      traveling = false;
      visit.disabled = nextCity.disabled = false;
    }
  }
  visitCity = travel;
  visit.onclick = () => travel(destinationIndex);
  nextCity.onclick = () => travel(pendingDestination);

  dialog.addEventListener("cancel", event => {
    if (get("#back").hidden) event.preventDefault();
  });
  const letterText = get("#letter-text");
  const thumb = get(".letter-track i");
  function updateScroll() {
    const scale = letterText.clientHeight / letterText.scrollHeight;
    thumb.style.height = Math.max(24, letterText.clientHeight * scale) + "px";
    thumb.style.top = (letterText.clientHeight - thumb.offsetHeight) *
      letterText.scrollTop / Math.max(1, letterText.scrollHeight - letterText.clientHeight) + "px";
  }
  letterText.onscroll = updateScroll;
  new ResizeObserver(updateScroll).observe(letterText);
  function showLetter() {
    release();
    letter.showModal();
    if (awaitingLetter) saveFinale("free");
    awaitingLetter = false;
    document.body.classList.remove("finale-locked");
    letterText.scrollTop = 0;
    updateScroll();
  }
  treeLetter.onclick = showLetter;
  const playTrailer = createTrailer(trailer, () => action.focus());
  get("#home-back").onclick = () => letter.close();
  const restart = get<HTMLDialogElement>("#restart-confirm");
  get("#album-restart").onclick = get(".trailer-restart").onclick = () => restart.showModal();
  get("#cancel-restart").onclick = () => restart.close();
  function stopCityAudio() {
    stopSound();
    pauseIntro();
    stopMoscow();
    stopStreet();
    resetVienna();
    stopCityMusic();
    stopBeijing();
  }
  let prologueActive = false;
  async function openPatriki(initial: boolean) {
    prologueActive = traveling = true;
    release();
    stopCityAudio();
    resetIntro();
    fadeSound(1, 500);
    await showDisclaimer(() => coverTrack?.pause());
    await playPrologue();
    enterCity(initial);
    aside = "Ну вот. Совсем другое дело";
    asideUntil = performance.now() + 3200;
    release();
    prologueActive = traveling = false;
    startIntro();
  }
  const restartGame = async () => {
    if (traveling) return;
    traveling = true;
    let scene: Awaited<ReturnType<typeof loadCity>>;
    try {
      scene = await loadCity(route[0]);
    } catch {
      get("#restart-confirm p").textContent = "Не удалось загрузить Москву. Попробуй ещё раз.";
      return;
    } finally {
      traveling = false;
    }
    if (!restart.open) return;
    draw = scene;
    restart.close();
    trailer.close();
    dialog.close();
    letter.close();
    resetJourney();
    await openPatriki(false);
  };
  function resetJourney() {
    resetWardrobe();
    finishedFirefly = false;
    evening = 0;
    toast.disabled = false;
    visitedGod = false;
    collected.clear();
    pendingDestination = -1;
    finishTutorial = undefined;
    albumTip.hidden = true;
    nextCity.hidden = true;
    resetMemories();
    finished = false;
    index = 0;
    try {
      for (const city of route) localStorage.removeItem("five-stops:" + city.id);
      localStorage.removeItem("five-stops:evening");
      localStorage.removeItem("five-stops:god");
      localStorage.removeItem("five-stops:firefly");
      localStorage.removeItem("five-stops:home");
      localStorage.removeItem(finaleKey);
      localStorage.removeItem("five-stops:experiment");
      localStorage.removeItem("five-stops:stop");
    } catch {}
    count();
    winner = result.textContent = "";
    rotation = 0;
    wheel.style.transform = "";
    spin.textContent = "Крутить колесо";
    hint.hidden = false;
  }
  function enterCity(initial = false) {
    approachingPoster = false;
    const city = route[index];
    if (city.id === "moscow") wearWinterOutfit();
    get("#wardrobe option").textContent = city.id === "moscow" ? "Зимний" : "Обычный";
    visited.clear();
    smokeWalk = new SmokeWalk();
    greeting = new LocalGreeting();
    get("#buy-souvenir").textContent = "Купить";
    get<HTMLButtonElement>("#buy-souvenir").disabled = false;
    tourActions.hidden = offline.hidden = true;
    sayingFarewell = false;
    issue.reset();
    beijingWalk.reset();
    tourLines = [];
    companionX = undefined;
    onTourEnd = undefined;
    cafe.reset();
    coffee.hidden = table.hidden = true;
    for (const marker of markers) marker.remove();
    markers.length = 0;
    const destinationIndex = (index + 1) % route.length;
    const destination = route[destinationIndex];
    const home = finished && index === 0;
    const opening = index === 0 && !home;
    introStep = 0;
    carTime = 0;
    aside = "";
    phoneApproach = false;
    choosingDirection = false;
    ringAt = 0;
    clearTimeout(replyTimer);
    document.body.classList.remove("phone-approach");
    bookingAlert.hidden = true;
    if (!initial) resetIntro();
    line.textContent = opening ? introLines[0] : "Ну вот и полночь…";
    speech.classList.toggle("intro", opening || city.id === "beijing");
    speech.classList.remove("memory");
    stopCityAudio();
    videoCall.reset();
    awaitingLetter = false;
    document.body.classList.remove("finale-locked", "at-bench");
    document.body.classList.toggle("homecoming", home);
    const saved = loadFinale();
    const resumed = home && Boolean(saved.phase);
    discovered = saved.phase === "discovered";
    thoughtUntil = 0;
    stage = resumed ? 5 : home ? 1 : 0;
    speech.disabled = home;
    speech.title = home ? "" : "Пропустить реплику";
    midnightTime = resumed ? 60 : 0;
    counter.hidden = true;
    counter.textContent = "";
    speech.hidden = true;
    const beijing = city.id === "beijing";
    const vienna = city.id === "vienna";
    if (vienna) agent.load();
    const riverside = city.id === "pyongyang";
    const bangkok = city.id === "bangkok";
    arrival.finish();
    if (bangkok && evening < 3) {
      hint.hidden = false;
      arrival.start();
    }

    if (beijing) {
      const activate = () => {
        if (route[index].id === "beijing") startBeijing();
      };
      activate();
      window.addEventListener("pointerdown", activate, { once: true });
      window.addEventListener("keydown", activate, { once: true });
    }
    if (opening) {
      const activate = () => {
        if (index === 0 && !finished && !prologueActive) startIntro();
      };
      activate();
      window.addEventListener("pointerdown", activate, { once: true });
      window.addEventListener("keydown", activate, { once: true });
    }
    if (vienna || riverside) {
      const activate = () => {
        if (route[index] === city) startCityMusic(vienna ? "vienna" : "pyongyang");
      };
      activate();
      window.addEventListener("pointerdown", activate, { once: true });
      window.addEventListener("keydown", activate, { once: true });
    }
    if (bangkok) {
      const activate = () => {
        if (route[index].id === "bangkok" && !rooftop.open && !bar.open && !room.open) startStreet();
      };
      if (traveling) activate();
      else {
        window.addEventListener("pointerdown", activate, { once: true });
        window.addEventListener("keydown", activate, { once: true });
      }
    }
    if (home) {
      const enable = () => {
        if (finished && index === 0) {
          prepareSound();
          startMoscow(stage);
        }
      };
      startMoscow(stage);
      window.addEventListener("pointerdown", enable, { once: true });
      window.addEventListener("keydown", enable, { once: true });
    }
    walkingHome = home && !resumed;
    resting = resumed && saved.phase === "bench";
    if (resting) thoughtUntil = performance.now() + 4200;
    walkOn.hidden = treeLetter.hidden = true;
    if (home) hint.hidden = true;
    x = resumed ? finale.bench : bangkok ? 80 : city.start;
    if (home && !discovered && saved.phase !== "free") {
      document.body.classList.add("finale-locked");
      if (resting) document.body.classList.add("at-bench");
      if (saved.phase === "ring") videoCall.ring();
      if (saved.phase === "call") videoCall.restore(saved.country, saved.line);
      if (saved.phase === "letter") awaitingLetter = true;
    }
    steps = 0;
    face = 1;
    action.hidden = true;
    get<HTMLImageElement>("#action img").src = "./art/" + (home || bangkok ? city : destination).art.card;
    document.body.dataset.city = city.id;
    get("h1").textContent = city.name;
    get("header small").textContent = home ? "1 января 2027 · Полночь" : opening ? city.subtitle + " · Малая Бронная" : city.subtitle;
    get("canvas").setAttribute("aria-label", "Прогулка · " + (opening ? "Патриаршие пруды" : city.name) + ". Стрелки или A и D для ходьбы, E у открытки.");
    get("#action span").hidden = !home;
    action.setAttribute("aria-label", home ? "2027… · Смотреть трейлер Five Stops to Midnight II" : "Открыть открытку");
    document.title = "Five Stops to Midnight · " + city.name;
    if (bangkok) {
      if (evening >= 3) enterChinatown();
      else {
        door.setAttribute("aria-label", "Войти в VASO");
        door.querySelector("span")!.textContent = "Войти в VASO";
      }
      awardBangkok = collectCard;
    }
    if (riverside) {
      speak(welcome);
      speech.title = "Следующая реплика";
    }
    action.onclick = () => {
      if (!home && (tourLines.length || (beijing && beijingWalk.phrase) || !speech.hidden)) {
        speech.click();
        return;
      }
      if (sayingFarewell || smokeWalk.active) return;
      collectCard();
    };
    function collectCard() {
      if (opening && ticketPending()) return;
      if (beijing && !beijingWalk.ready) return;
      if (bangkok && evening < 4) return;
      if (home) {
        if (action.hidden || document.body.classList.contains("finale-locked")) return;
        release();
        thoughtUntil = 0;
        playTrailer();
        return;
      }
      if (riverside) finishTour(awardCard);
      else awardCard();
    }
    function awardCard() {
      const firstVisit = !collected.has(city.id);
      collected.add(city.id);
      try {
        localStorage.setItem("five-stops:" + city.id, "1");
      } catch {}
      count();

      const afterMemory = () => {
        if (!bangkok) return nextCard();
        release();
        pendingDestination = destinationIndex;
        finishTutorial = nextCard;
        albumTip.hidden = false;
        dialog.close();
        album.focus({ preventScroll: true });
      };
      if (firstVisit && question(city.id)) {
        showCard(city, city.message);
        setDestination(-1);
        get("#back").hidden = get("#close").hidden = true;
        get("#postcard p").textContent = "";
        openDialog("Моя открытка");
        editMemory(city.id, afterMemory);
      } else afterMemory();
    }
    function nextCard() {
      if (opening) {
        showCard(destination, "");
        setDestination(destinationIndex);
        get("#back").hidden = get("#close").hidden = true;
        get("#postcard p").textContent = "";
        travelHint.hidden = true;
        openDialog("");
        visit.focus();
        return;
      }
      showCard(city, city.message);
      setDestination(destinationIndex);
      get("#back").hidden = get("#close").hidden = true;
      get("#postcard p").textContent = "";
      travelHint.hidden = true;
      visit.hidden = true;
      pendingDestination = destinationIndex;
      nextCity.hidden = false;
      get<HTMLImageElement>("#next-city img").src = "./art/" + destination.art.card;
      get("#next-city span").textContent = destination.name;
      nextCity.setAttribute("aria-label", destinationIndex === 0 ? "Домой, в Москву" : "Перейти в город " + destination.name);
      const note = recollection(city.id);
      const flip = get<HTMLButtonElement>("#flip-card");
      const saved = get("#saved-note");
      flip.hidden = false;
      flip.textContent = "Перевернуть";
      const pencil = get("#edit-note");
      pencil.hidden = false;
      pencil.onclick = () => {
        showCard(city, city.message);
        get("#postcard p").textContent = "";
        editMemory(city.id, nextCard);
      };
      if (note) {
        saved.textContent = note;
        saved.hidden = false;
        dialog.classList.add("reading");
        flip.onclick = () => {
          const turned = dialog.classList.toggle("turned");
          get("figure").inert = turned;
          saved.inert = !turned;
          flip.textContent = turned ? "К открытке" : "Перевернуть";
        };
        saved.inert = true;
      } else {
        flip.onclick = () => {
          nextCity.hidden = flip.hidden = true;
          editMemory(city.id, nextCard);
        };
      }
      openDialog("Мои открытки");
      nextCity.focus();
    }
  }
  const start = get<HTMLButtonElement>("#cover button");
  const newGame = get<HTMLButtonElement>("#cover-restart");
  if (index || finished || collected.size) {
    start.textContent = "Продолжить";
    newGame.hidden = false;
  }
  cover.oncancel = (event) => event.preventDefault();
  cover.showModal();
  const coverSound = get<HTMLButtonElement>("#cover-sound");
  coverTrack = new Audio("./sound/cover.mp3");
  coverTrack.loop = true;
  coverTrack.volume = 0.32;
  const unlockCover = () => {
    if (coverSound.getAttribute("aria-pressed") === "true" && coverTrack?.paused) {
      void coverTrack.play().catch(() => {});
    }
  };
  unlockCover();
  cover.addEventListener("pointerdown", unlockCover);
  cover.addEventListener("keydown", unlockCover);
  coverSound.onclick = () => {
    const enabled = toggleSound();
    updateSoundButtons(enabled);
    if (enabled) unlockCover();
    else coverTrack?.pause();
  };
  const sceneSound = sound.onclick!;
  sound.onclick = event => {
    if (cover.open) coverSound.click();
    else sceneSound.call(sound, event);
  };
  const restartFromCover = await new Promise<boolean>((resolve) => {
    start.onclick = () => {
      prepareSound();
      resolve(false);
    };
    newGame.onclick = () => restart.showModal();
    if (!newGame.hidden) {
      get("#confirm-restart").onclick = () => {
        cover.classList.add("restarting");
        restart.close();
        resolve(true);
      };
    }
  });
  sound.onclick = sceneSound;
  cover.removeEventListener("pointerdown", unlockCover);
  cover.removeEventListener("keydown", unlockCover);
  if (!restartFromCover && (index || finished || collected.size)) coverTrack.pause();
  start.disabled = newGame.disabled = coverSound.disabled = true;
  cover.querySelector<HTMLElement>(".cover-actions")!.style.visibility = "hidden";
  coverSound.hidden = true;
  prepareSound();
  draw = await loadCity(route[restartFromCover ? 0 : index], !restartFromCover && finished);
  if (restartFromCover) resetJourney();
  get("#confirm-restart").onclick = restartGame;
  const showPrologue = index === 0 && !finished && !collected.size;
  if (!showPrologue) enterCity(true);
  traveling = true;
  if (!restartFromCover) {
    cover.classList.add("opening");
    const art = cover.querySelector<HTMLElement>(".cover-art")!;
    await Promise.allSettled(art.getAnimations().map(animation => animation.finished));
  }
  cover.close();
  if (showPrologue) void openPatriki(true);
  else traveling = false;
  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (prologueActive || (showPrologue && cover.open)) {
      requestAnimationFrame(tick);
      return;
    }
    const inBeijing = route[index].id === "beijing";
    const wasAgent = agent.active;
    agent.update(now);
    if (wasAgent && !agent.active) {
      unlockOutfit("tuxedo");
      speak(["Даша: 007 License to Travel"]);
    }
    const modalOpen = !offline.hidden || videoCall.open || issue.open || agent.active || gallery.open || cafeMenu.open || beijingWalk.open || traveling || room.open || journey.open || trailer.open || letter.open || bar.open || dialog.open || booking.open;
    const paused = modalOpen;
    if (paused) approachingPoster = false;
    const patriki = index === 0 && !finished;
    if (aside && now >= asideUntil) {
      aside = "";
    }
    if (!paused) arrival.advance(dt);
    if (!paused && route[index].id === "vienna") cafe.update(dt);
    const locked = document.body.classList.contains("finale-locked");
    const end = (stage ? finale.width : route[index].width) - 76;
    const inBangkok = route[index].id === "bangkok";
    if ((inBangkok || sayingFarewell || greeting.active) && !paused && tourLines.length) {
      streetLineTime += dt;
      const duration = sayingFarewell || greeting.active
        ? Math.max(2.6, 0.8 + tourLines[0].length / 16)
        : Math.max(3, tourLines[0].length / 12);
      if (streetLineTime >= duration) speech.click();
    }
    const chinatown = inBangkok && evening >= 3;
    const atEntrance = chinatown && x >= (visitedGod ? restaurant.x - 142 : godEntrance.x);
    const onBreak = smokeWalk.active;
    const dir = onBreak || greeting.active ? 0 : pendingDestination >= 0 || endingEvening || ((!inBangkok || atEntrance) && tourLines.length) || paused || phoneApproach || (locked && !walkingHome) || cafe.seated || arrival.active || stage === 2 || stage === 3 ? 0 :
      approachingPoster || walkingHome || (patriki && introStep === 2 && carTime > 0) ? 1 :
      Number(held.has("ArrowRight") || held.has("KeyD") || held.has("touch1")) -
      Number(held.has("ArrowLeft") || held.has("KeyA") || held.has("touch0"));
    const prev = x;
    const speed = stage ? 76 : 108;
    const edge = chinatown ? 80 : 28;
    const nextStop = patriki && introStep < 4 ? patrikiMiddle : undefined;
    const limit = nextStop ?? (chinatown ? (visitedGod ? restaurant.x - 52 : godEntrance.x) : end);
    x = Math.max(edge, Math.min(limit, x + dir * speed * dt));
    if (route[index] === pyongyang && !paused) {
      if (!onBreak && prev < greetingStop && x >= greetingStop && greeting.begin()) {
        x = greetingStop;
        release();
        tourActions.hidden = true;
      }
      if (greeting.update(dt)) speak(localGreeting, () => greeting.leave());
      x = smokeWalk.update(dt, x, greeting.active);
      if (x !== prev) face = Math.sign(x - prev);
      if (onBreak && !smokeWalk.active) speak([secondGuideThought]);
    }
    const midpoint = finale.midnight;
    let memory = "";
    if (stage === 1) {
      const start = route[index].start;
      const walk = snowfallWalk(midpoint - start, speed, dt);
      x = start + (midpoint - start) * walk.progress;
      if (walk.stop >= 0) {
        const thoughts = memories[walk.stop];
        memory = thoughts[Math.floor(walk.pauseFraction * thoughts.length)];
      }
      if (line.textContent !== memory) {
        line.textContent = memory;
        speech.classList.toggle("memory", Boolean(memory));
      }
      if (walk.finished) {
        x = midpoint;
        line.textContent = "Ну вот и полночь…";
        stage = 2;
        startMoscow(stage);
      }
    }
    if (stage === 2) {
      midnightTime += dt;
      const strike = midnightCount(midnightTime);
      const thought = strike === 12 ? 7 : strike >= 3 ? Math.floor((strike + 1) / 2) : Number(midnightTime >= 2.6);
      if (line.textContent !== midnightThoughts[thought]) line.textContent = midnightThoughts[thought];
      if (strike && counter.textContent !== String(strike)) {
        counter.hidden = false;
        counter.textContent = String(strike);
        counter.animate([{ transform: "scale(1.25)" }, { transform: "scale(1)" }], 240);
      }
      if (strike === 12) {
        stage = 3;
        midnightTime = 0;
        startMoscow(stage);
      }
    } else if (stage >= 3) {
      midnightTime += dt;
      if (stage === 3 && midnightTime >= 1.5) counter.hidden = true;
      if (stage === 3 && midnightTime >= 4) {
        stage = 4;
        startMoscow(stage);
      }
    }
    if (patriki && !paused) {
      if (!aside && introStep === 0) nextIntro(now);
      if (carTime > 0) carTime += dt;
      if (!aside && introStep === 1 && x >= 414) nextIntro(now);
      if (x >= 414 && !carTime) carTime = dt;
      if (!aside && introStep === 2 && x >= patrikiMiddle && sportsPosition(carTime) >= x) nextIntro(now);
      if (!aside && introStep === 3 && x >= patrikiMiddle) {
        introStep++;
        phoneApproach = true;
        release();
        document.body.classList.add("phone-approach");
        aside = "Надо подумать…";
        asideUntil = now + 2200;
        choosingDirection = true;
      }
      if (choosingDirection && !aside) {
        choosingDirection = false;
        ticketTitle.hidden = ticket.hidden = true;
        selected = stay;
        booking.showModal();
        showDirections();
      }
      if (ringAt && now >= ringAt) {
        ringAt = 0;
        bookingAlert.hidden = false;
        playSound("phone", 0.72);
      }
      if (line.textContent !== aside) line.textContent = aside;
    }

    if (stage === 4 && walkingHome && x >= finale.bench) {
      x = finale.bench;
      walkingHome = false;
      resting = true;
      thoughtUntil = now + 4200;
      stage = 5;
      release();
      document.body.classList.add("finale-locked", "at-bench");
      saveFinale("bench");
    }
    if (stage === 5 && !locked && !discovered && x >= end - 100) {
      discovered = true;
      saveFinale("discovered");
      thoughtUntil = now + 3200;
      line.textContent = "А это ещё что?";
    }
    if (resting && line.textContent !== "О, а это что за игрушки? Что-то знакомое…")
      line.textContent = "О, а это что за игрушки? Что-то знакомое…";
    if (!arrival.active && route[index] !== pyongyang)
      speech.hidden = !memory && !(patriki && aside) && now >= thoughtUntil &&
        stage !== 2 && !(stage === 3 && midnightTime < 3.6);
    if (x === end) walkingHome = false;
    if (x !== prev) {
      if (dir) face = dir;
      hint.hidden = true;
    }
    steps += Math.abs(x - prev);
    if (beijingWalk.open) face = 1;
    const touring = route[index] === pyongyang;
    if (touring && greeting.active) face = -1;
    if (chinatown) {
      companionX = x + face * 52;
      if (!visitedGod && !greetedAtGod && !paused && !tourLines.length && x >= godEntrance.x) {
        greetedAtGod = true;
        release();
        speak(godArrival);
      }
      if (x < restaurant.x - 150) greetedAtRestaurant = false;
      if (evening < 4 && visitedGod && pendingDestination < 0 && !paused && !greetedAtRestaurant && companionX >= restaurant.x - 90) {
        release();
        greetedAtRestaurant = true;
        speak(restaurantArrival, () => enterVenue());
      }
    }
    const pos = draw(
      x,
      face,
      x === prev ? 0 : steps,
      now / 1000,
      paused ? 0 : dt,
      !door.hidden && (chinatown && nearGod() || door.matches(":hover, :focus-visible")),
      finished && index === 0,
      stage >= 3 ? midnightTime : null,
      cafe,
      !table.hidden && table.matches(":hover, :focus-visible"),
      resting,
      agent,
      companionX,
      touring ? { walk: smokeWalk, greeting } : undefined,
      inBeijing && beijingWalk.near && !paused,
      chinatown,
      carTime,
    );
    if (inBangkok && tourLines.length) {
      speech.classList.add("intro");
      if (line.textContent !== tourLines[0]) line.textContent = tourLines[0];
      speech.hidden = paused;
    }
    const guideAway = touring && (smokeWalk.active || greeting.active);
    guide.hidden = !touring || paused || guideAway || Boolean(tourLines.length);
    guide.style.left = Math.min(innerWidth - 24, pos.guideX) + "px";
    guide.style.top = pos.guideTop + "px";
    if (guide.hidden || x !== prev) tourActions.hidden = true;
    guide.setAttribute("aria-expanded", String(!tourActions.hidden));
    const menuMargin = tourActions.offsetWidth / 2 + 8;
    tourActions.style.left = Math.max(menuMargin, Math.min(innerWidth - menuMargin, pos.guideX)) + "px";
    tourActions.style.top = pos.guideTop - 34 + "px";
    smoke.hidden = false;
    kitchen.hidden = x < 470 || x > 780;
    const inVienna = route[index].id === "vienna";
    if (touring || inVienna) {
      const phrase = tourLines[0] || "";
      speech.hidden = paused || !phrase;
      speech.classList.toggle("memory", phrase.startsWith("Даша (про себя):"));
      if (phrase && line.textContent !== phrase && !phrase.endsWith(": " + line.textContent)) line.textContent = phrase;
    }
    if (inBeijing) {
      const display = pos.points[0];
      const distance = (display.x - pos.heroX) * 450 / innerHeight;
      if (!paused) beijingWalk.update(dt, x, end, distance, pos.passingCar, display.x);
      else get("#boutique").hidden = true;
      speech.hidden = paused || !beijingWalk.phrase;
      if (line.textContent !== beijingWalk.phrase) line.textContent = beijingWalk.phrase;
    }
    const tableVisible = inVienna &&
      pos.tableX > 0 && pos.tableX < innerWidth;
    table.hidden = !tableVisible || cafe.seated;
    table.disabled = paused || cafe.seated || Boolean(tourLines.length);
    table.style.left = pos.tableX + "px";
    table.style.setProperty("--label-shift", Math.max(85 - pos.tableX, Math.min(0, innerWidth - 85 - pos.tableX)) + "px");
    coffee.hidden = !tableVisible || !cafe.seated || paused || Boolean(tourLines.length);
    if (!coffee.hidden) {
      coffee.textContent = cafe.label;
      coffee.style.left = Math.max(106, Math.min(innerWidth - 106, pos.tableX)) + "px";
    }
    pos.points.forEach((point, i) => {
      if (!markers[i]) {
        const button = document.createElement("button");
        button.dataset.point = point.name;
        button.setAttribute("aria-label", point.name);
        if (point.name === "Витрина галереи") {
          button.textContent = "Посмотреть картины";
          button.setAttribute("aria-label", button.textContent);
        }
        if (touring && point.name !== magazine.name) {
          button.textContent = point.name;
          button.dataset.landmark = "";
        }
        if (point.name === poster) button.dataset.poster = "";
        if (point.name === magazine.name) button.dataset.magazine = "";
        button.onclick = event => {
          if (inBeijing) get("#boutique").click();
          else if (point.name === poster) {
            if (agent.active || approachingPoster) return;
            release();
            approachingPoster = true;
          }
          else if (inVienna && point.name === "Витрина галереи") {
            release();
            gallery.show();
          }
          else if (touring) {
            event.stopPropagation();
            speak(visitStop(i, visited));
          }
        };
        document.body.append(button);
        markers.push(button);
      }
      const marker = markers[i];
      if (inBeijing) {
        marker.disabled = !beijingWalk.near;
        marker.classList.toggle("near", !marker.disabled);
      }
      const landmark = touring && point.name !== magazine.name;
      marker.hidden = (touring && greeting.active) || point.x < 12 || point.x > innerWidth - 12 || (paused && !landmark);
      if (inVienna) marker.hidden ||= cafe.seated || Boolean(tourLines.length);
      if (point.name === poster) {
        const near = Math.abs(point.x - pos.heroX) < innerHeight * posterReach / 450 &&
          point.x < innerWidth - innerHeight * 0.04;
        marker.classList.toggle("near", near);
        marker.disabled = approachingPoster;
        if (approachingPoster && (near || x === end)) {
          approachingPoster = false;
          aside = "";
          agent.start();
        }
      }
      if (point.name === magazine.name) {
        marker.onclick = () => issue.pickup(marker, pos.heroX);
        const near = Math.abs(magazine.x - x) <= magazine.reach;
        marker.hidden ||= issue.picked;
        marker.disabled = !near || Boolean(tourLines.length) || guideAway || !tourActions.hidden;
        marker.classList.toggle("near", near);
      } else if (touring) {
        const near = Math.abs(stops[i].near - x) <= 80;
        marker.hidden ||= paused || guideAway || Boolean(tourLines.length) || !tourActions.hidden;
        marker.disabled = marker.hidden;
        marker.classList.toggle("near", near);
      }
      const galleryPoint = point.name === "Витрина галереи";
      if (galleryPoint) {
        marker.hidden ||= Math.abs(point.x - pos.heroX) > 115 * pos.scale;
        marker.disabled = marker.hidden;
      }
      const margin = landmark ? marker.offsetWidth / 2 + 8 : 0;
      marker.style.left = Math.max(margin, Math.min(innerWidth - margin, point.x)) + "px";
      marker.style.top = point.y + "px";
      if (!galleryPoint && !landmark) {
        marker.style.width = point.width + "px";
        marker.style.height = point.height + "px";
      }
    });
    if (!bookingAlert.hidden) {
      const margin = bookingAlert.offsetWidth / 2 + 8;
      bookingAlert.style.left = Math.max(margin, Math.min(innerWidth - margin, pos.heroX)) + "px";
      bookingAlert.style.top = pos.heroTop - 16 + "px";
    }
    if (!speech.hidden) {
      const raw = tourLines[0] ?? line.textContent ?? "";
      const match = raw.match(/^(Даша(?: \(про себя\))?|Гид|Местный житель|Официант|Сергей): (.+)$/);
      const name = match?.[1] ?? (inBangkok && companionX !== undefined && tourLines.length &&
        !(endingEvening && tourLines.length % 2 === 1) && tourLines[0] !== godArrival.at(-1) ? "Сергей" : "Даша");
      const speaker = speech.querySelector("strong")!;
      if (speaker.textContent !== name) speaker.textContent = name;
      if (match && line.textContent !== match[2]) line.textContent = match[2];
      const margin = speech.offsetWidth / 2 + 8;
      const dashaSpeaking = endingEvening && tourLines.length % 2 === 1;
      const waiterSpeaking = inVienna && name === "Официант";
      const speakerX = waiterSpeaking ? pos.waiterX : inVienna && cafe.seated ? pos.tableX : dashaSpeaking ? pos.heroX : chinatown && tourLines[0] === godArrival.at(-1) ? pos.heroX : inBangkok && companionX !== undefined ? pos.companionX :
        touring && name === "Местный житель" ? pos.localX : touring && name === "Гид" ? pos.guideX : pos.heroX;
      let center = Math.max(margin, Math.min(innerWidth - margin, speakerX));
      if (inBeijing && beijingWalk.near) {
        const display = pos.points[0];
        const rightEdge = display.x - display.width / 2 - 8;
        center = Math.max(margin, Math.min(center, rightEdge - speech.offsetWidth / 2));
      }
      speech.style.left = center + "px";
      const anchor = (waiterSpeaking ? pos.waiterTop : pos.heroTop) - 16;
      speech.style.transform = stage > 0 ? "translate(-50%, -100%)" : "";
      if (stage > 0) speech.style.top = anchor + "px";
      else speech.style.top = inVienna ? Math.max(speech.offsetHeight + 10, anchor) + "px" : inBangkok && companionX !== undefined ? "70%" : "";
      const offset = touring || inVienna || inBeijing || (inBangkok && companionX !== undefined) ? speakerX - center : 0;
      speech.style.setProperty("--speaker-offset", Math.max(16 - margin, Math.min(margin - 16, offset)) + "px");
    }
    const atGod = chinatown && nearGod();
    if (chinatown) setChinatownDoor(atGod);
    const venue = chinatown ? (atGod ? godEntrance : restaurant) : hotel;
    const entryX = atGod ? pos.heroX + (venue.x - x) * pos.scale : pos.hotelX;
    const entryWidth = atGod ? godEntrance.width * pos.scale : pos.hotelWidth;
    const outOfReach = chinatown && !atGod &&
      ((evening < 4 && !greetedAtRestaurant) || Math.abs((companionX ?? x) - venue.x) > 115);
    door.hidden = !inBangkok || pendingDestination >= 0 || outOfReach || paused || (tourLines.length > 0 && !atGod) || arrival.active || entryX + entryWidth / 2 < 0 || entryX - entryWidth / 2 > innerWidth;
    door.style.left = entryX + "px";
    door.style.top = ((venue.bottom - venue.height) / 450 * 100) + "%";
    door.style.width = (chinatown ? entryWidth : Math.max(entryWidth, innerHeight * 350 / 450)) + "px";
    door.style.height = (chinatown ? venue.height : hotel.height + 315 - hotel.bottom) / 450 * 100 + "%";
    const cardMargin = stage ? 78 : Math.max(27, innerHeight * 0.0425) + 4;
    walkOn.hidden = !resting;
    walkOn.style.left = "50%";
    const letterMargin = treeLetter.offsetWidth / 2 + 8;
    treeLetter.hidden = stage < 5 || (locked && !awaitingLetter) ||
      (!awaitingLetter && (pos.letterX < 24 || pos.letterX > innerWidth - 24));
    treeLetter.style.left = Math.max(letterMargin, Math.min(innerWidth - letterMargin, pos.letterX)) + "px";
    positionCharms(stage === 5 && (resting || !locked), pos.treeX, pos.scale);
    if (stage === 5) videoCall.positionIncoming(pos.heroX, pos.heroTop);
    const atEnd = x >= end - 36;
    const cardRight = innerWidth - cardMargin;
    const keepCardVisible = atEnd;
    action.hidden = (inVienna && (cafe.seated || Boolean(tourLines.length))) || (touring && modalOpen) ||
      (touring && (guideAway || sayingFarewell || !tourActions.hidden)) ||
      (patriki && ticketPending()) ||
      (inBeijing && (paused || !beijingWalk.ready)) ||
      (inBangkok && evening < 4) || pendingDestination >= 0 ||
      (stage > 0 && (stage < 5 || locked)) || (!inBangkok && !keepCardVisible && pos.cardX > cardRight);
    if (!finished || index !== 0) {
      action.setAttribute("aria-label", !speech.hidden ? "Пропустить реплику" : "Открыть открытку");
    }
    action.style.left = (stage ? Math.min(pos.cardX, cardRight) : inBangkok ? Math.min(cardRight, Math.max(cardMargin, pos.heroX + 75)) :
      keepCardVisible ? Math.min(pos.cardX, cardRight) : pos.cardX) + "px";
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
run().catch(
  () => (hint.textContent = "Не удалось загрузить сцену. Обновите страницу."),
);
