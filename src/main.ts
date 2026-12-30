import "./style.css";
import { createCafe, freeTable } from "./cafe";
import { loadCityLife } from "./city-life";
import { createArrival } from "./arrival";
import { startIntro, pauseIntro, resetIntro, fadeSound, startBeijing, stopBeijing, startCityMusic, stopCityMusic } from "./wheel-sound";
import { resetVienna } from "./vienna";
import { snowfallWalk, skipMemory } from "./wheel-sound";
import { prepareSound, playSound, stopSound, toggleSound, startJazz, stopJazz, startMoscow, stopMoscow, midnightCount, startStreet, stopStreet } from "./wheel-sound";
import { route, pyongyang, finale } from "./city";
import { createScene } from "./scene";
import { hotel, loadBangkokArt } from "./bangkok";

const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const dialog = get<HTMLDialogElement>("#postcard");
const letter = get<HTMLDialogElement>("#home-letter");
const action = get("#action");
const treeLetter = get("#tree-letter");
const walkOn = get("#walk-on");
const cover = get<HTMLDialogElement>("#cover");
const booking = get<HTMLDialogElement>("#booking-phone");
const bookingAlert = get<HTMLButtonElement>("#booking-alert");
const patrikiBar = get<HTMLButtonElement>("#patriki-bar");
const introLines = [
  "Как же я люблю Москву",
  "Совсем недавно вернулась с Пхукета",
  "Но в Таиланде осталось ещё увидеть столицу. Бангкок",
];
const memories = [
  [
    "Кто бы мог подумать, что за один год столько всего случится? Столько новых мест, знакомств, воспоминаний…",
  ],
  [
    "От Бангкока я ничего особенного не ждала. А как же мне там понравилось!",
    "Вспоминаю, как всё вышло из-под контроля, и до сих пор улыбаюсь.",
    "А в Вене я могла часами сидеть за чашкой кофе и смотреть, как мимо идут люди.",
  ],
  [
    "И кто бы мог подумать, что я так влюблюсь в Пекин?",
    "В Пхеньяне я столько расспрашивала гида, что почувствовала себя журналисткой.",
    "Интересно, сколько ещё в мире мест, куда я и не думала поехать, а мне там так понравится?",
  ],
];
const coffee = get("#coffee");
const table = get("#coffee-table");
const sound = get<HTMLButtonElement>("#sound");
sound.onclick = () => {
  const enabled = toggleSound();
  if (index === 0 && !finished) {
    if (enabled) startIntro();
    else pauseIntro();
  }
  const cityId = route[index].id;
  if (enabled && (cityId === "vienna" || cityId === "pyongyang")) startCityMusic(cityId);
  if (enabled && route[index].id === "bangkok") startStreet();
  if (route[index].id === "beijing") {
    if (enabled) startBeijing();
    else stopBeijing();
  }
  sound.setAttribute("aria-pressed", String(enabled));
  sound.textContent = enabled ? "🔊" : "🔇";
};
const future = get<HTMLButtonElement>("#future");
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
future.onclick = () => {
  prepareSound();
  release();
  journey.showModal();
};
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
    get(".needle").animate(ticks, timing);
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
    await animation.finished;
  }
  rotation = target;
  wheel.style.transform = `rotate(${rotation}deg)`;
  winner = countries[selected].name;
  result.textContent = winner;
  if (journey.open) playSound("bell");
  spin.textContent = "Крутить ещё раз";
  spin.disabled = false;
};
const entry = get<HTMLButtonElement>("#hotel-entry");
const bar = get<HTMLDialogElement>("#firefly");
const toast = get<HTMLButtonElement>("#toast");
const greeting = get("#greeting");
entry.style.top = (hotel.bottom - hotel.height) / 450 * 100 + "%";
entry.style.height = hotel.height / 450 * 100 + "%";
entry.onclick = () => {
  release();
  get(".bar-room").classList.remove("toasting");
  greeting.textContent = "Servus!";
  get(".bar-caption").textContent = "Он замечает нас и поднимает бокал.";
  toast.disabled = false;
  bar.showModal();
  stopStreet();
  startJazz();
  const pan = get(".bar-pan");
  pan.scrollLeft = pan.scrollWidth - pan.clientWidth;
};
toast.onclick = () => {
  playSound("glass");
  get(".bar-room").classList.add("toasting");
  greeting.textContent = "Prost!";
  get(".bar-caption").textContent = "Мы чокаемся. На миг звон бокалов слышнее контрабаса.";
  toast.disabled = true;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    greeting.animate([{ transform: "translateY(5px)", opacity: 0.3 }, { transform: "translateY(0)", opacity: 1 }], 400);
};
get("#bar-exit").onclick = () => bar.close();
bar.addEventListener("close", () => {
  stopJazz();
  startStreet();
});
const hint = get("#hint");
const collection = get("#collection");
const returnAlbum = get("#return-album");
const visit = get<HTMLButtonElement>("#visit");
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
  get("#album-restart").hidden = true;
  collection.hidden = true;
  returnAlbum.hidden = true;
  const img = get<HTMLImageElement>("figure img");
  img.src = "./art/" + card.art.card;
  img.alt = "Открытка · " + card.name;
  get("figcaption").textContent = card.name;
  get("#postcard p").textContent = message;
  get("figure").hidden = false;
}
function openDialog(title: string) {
  release();
  get("#postcard h2").textContent = title;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
let destinationIndex = -1;
const travelHint = get("#travel-hint");
function setDestination(target: number) {
  destinationIndex = target;
  visit.hidden = target < 0 || target === index;
  travelHint.hidden = visit.hidden;
  if (!visit.hidden) {
    const label = "Перейти в город " + route[target].name;
    visit.setAttribute("aria-label", label);
    visit.title = label;
    travelHint.textContent = "Нажми на открытку, чтобы перейти в город";
  }
}
function showAlbum() {
  collection.replaceChildren();
  const cards = route.filter((city) => collected.has(city.id));
  collection.hidden = !cards.length;
  get("#album-restart").hidden = !cards.length;
  get("figure").hidden = true;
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
    card.append(image, city.name + (current ? " · Здесь" : " ↗"));
    card.setAttribute("aria-current", String(current));
    card.onclick = () => current ? dialog.close() : visitCity(route.indexOf(city));
    const memory = document.createElement("span");
    memory.textContent = city.message;
    card.append(memory);
    tile.append(card);
    collection.append(tile);
  }
  openDialog("Мои открытки");
}
let visitCity: (destination: number) => void;
get("#album").onclick = returnAlbum.onclick = showAlbum;
get("#back").onclick = get("#close").onclick = () => dialog.close();
window.addEventListener("blur", release);
window.addEventListener("keydown", (e) => {
  if (cover.open || journey.open || letter.open || bar.open || dialog.open || booking.open || e.repeat || e.ctrlKey || e.metaKey) return;
  if (["ArrowRight", "ArrowLeft", "KeyA", "KeyD"].includes(e.code))
    held.add(e.code);
  if (e.code === "KeyE" && !table.hidden && action.hidden) table.click();
  else if (e.code === "KeyE" && !coffee.hidden) coffee.click();
  if (e.code === "KeyE" && !action.hidden) action.click();
  if (e.code === "KeyE" && !treeLetter.hidden) treeLetter.click();
  if (e.code === "KeyE" && action.hidden) {
    if (!patrikiBar.hidden) patrikiBar.click();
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
  const cafe = createCafe();
  table.onclick = coffee.onclick = () => {
    release();
    cafe.interact();
    x = freeTable;
    hint.hidden = true;
  };
  let walkingHome = false;
  let resting = false;
  walkOn.onclick = () => {
    resting = false;
    walkOn.hidden = true;
    walkingHome = true;
  };
  let stage = 0;
  let midnightTime = 0;
  const counter = get("#strike");
  let introStep = introLines.length;
  let introUntil = 0;
  let aside = "";
  let asideUntil = 0;
  let atBar = false;
  let notified = false;
  let phoneApproach = false;
  let ringAt = 0;
  const speech = get("#midnight");
  const line = get("#midnight span");
  const arrival = createArrival(speech);
  let memoryRemaining = 0;
  function nextIntro(now: number) {
    introStep++;
    introUntil = now + 4200;
  }
  bookingAlert.onclick = () => {
    release();
    bookingAlert.hidden = true;
    booking.showModal();
  };
  get("#booking-close").onclick = () => booking.close();
  booking.onclose = () => {
    phoneApproach = false;
    document.body.classList.remove("phone-approach");
    bookingAlert.hidden = true;
    atBar = false;
    aside = "Неделю назад вернулась из Таиланда. И вот уже снова туда лечу";
    asideUntil = performance.now() + 5500;
  };
  patrikiBar.onclick = () => {
    release();
    atBar = true;
    aside = "Патрики. Ну куда же без них";
    asideUntil = performance.now() + 3000;
    playSound("glass", 0.12);
  };
  speech.onclick = () => {
    if (arrival.active) arrival.skipLine();
    else if (stage === 1 && memoryRemaining > 0) skipMemory(memoryRemaining);
    else if (aside) asideUntil = 0;
    else if (introStep < introLines.length) nextIntro(performance.now());
    else if (stage === 2) midnightTime = 3;
  };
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
    if (traveling || !route[destination]) return;
    if (destination === 0 && collected.size === route.length) prepareSound();
    traveling = true;
    const version = dialogVersion;
    visit.disabled = true;
    try {
      const arrivingHome = destination === 0 && collected.size === route.length && (route[index] === pyongyang || !finished);
      const scene = await loadCity(route[destination], arrivingHome || finished);
      if (!dialog.open || version !== dialogVersion) return;
      await fadeTo(true);
      if (!dialog.open || version !== dialogVersion) return;
      draw = scene;
      if (arrivingHome) finished = true;
      index = destination;
      try {
        if (arrivingHome) localStorage.setItem("five-stops:home", "1");
        localStorage.setItem("five-stops:stop", route[index].id);
      } catch {}
      dialog.close();
      enterCity();

      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    } catch {
      get("#postcard p").textContent = "Не удалось загрузить город. Попробуй ещё раз.";
    } finally {
      if (!curtain.hidden) await fadeTo(false);
      traveling = false;
      visit.disabled = false;
    }
  }
  visitCity = travel;
  visit.onclick = () => travel(destinationIndex);
  function showLetter() {
    release();
    letter.showModal();
  }
  treeLetter.onclick = showLetter;
  for (const city of route) {
    const button = document.createElement("button");
    const image = new Image();
    image.src = "./art/" + city.art.card;
    image.alt = city.name;
    button.append(image);
    button.title = city.name;
    button.onclick = () => {
      letter.close();
      showCard(city, city.message);
      setDestination(route.indexOf(city));
      returnAlbum.hidden = false;
      openDialog("Мои открытки");
    };
    get("#keepsakes").append(button);
  }
  get("#home-back").onclick = () => letter.close();
  const restart = get<HTMLDialogElement>("#restart-confirm");
  get("#album-restart").onclick = get("#restart").onclick = () => restart.showModal();
  get("#cancel-restart").onclick = () => restart.close();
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
    dialog.close();
    letter.close();
    resetJourney();
    enterCity();
  };
  function resetJourney() {
    collected.clear();
    finished = false;
    index = 0;
    try {
      for (const city of route) localStorage.removeItem("five-stops:" + city.id);
      localStorage.removeItem("five-stops:home");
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
    const city = route[index];
    cafe.reset();
    coffee.hidden = table.hidden = true;
    for (const marker of markers) marker.remove();
    markers.length = 0;
    const destinationIndex = (index + 1) % route.length;
    const destination = route[destinationIndex];
    const home = finished && index === 0;
    const opening = index === 0 && !home;
    introStep = opening ? 0 : introLines.length;
    introUntil = 0;
    aside = "";
    atBar = notified = false;
    phoneApproach = false;
    ringAt = 0;
    document.body.classList.remove("phone-approach");
    bookingAlert.hidden = patrikiBar.hidden = true;
    if (!initial) resetIntro();
    line.textContent = opening ? introLines[0] : "Ну вот и полночь…";
    speech.classList.toggle("intro", opening);
    speech.classList.remove("memory");
    stopSound();
    stopMoscow();
    stage = home ? 1 : 0;
    midnightTime = 0;
    counter.hidden = true;
    counter.textContent = "";
    speech.hidden = true;
    stopStreet();
    resetVienna();
    stopCityMusic();
    stopBeijing();
    const beijing = city.id === "beijing";
    const vienna = city.id === "vienna";
    const riverside = city.id === "pyongyang";
    const bangkok = city.id === "bangkok";
    arrival.finish();
    if (bangkok) {
      hint.hidden = false;
      arrival.start();
    }
    sound.hidden = !home && !opening && !bangkok && !vienna && !beijing && !riverside;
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
        if (index === 0 && !finished) startIntro();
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
        if (route[index].id === "bangkok" && !bar.open) startStreet();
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
    walkingHome = home;
    resting = false;
    walkOn.hidden = treeLetter.hidden = true;
    if (home) hint.hidden = true;
    x = city.start;
    steps = 0;
    face = 1;
    action.hidden = true;
    get<HTMLImageElement>("#action img").src = "./art/" + (home ? city : destination).art.card;
    document.body.dataset.city = city.id;
    get("h1").textContent = city.name;
    get("small").textContent = home ? "1 января 2027 · Полночь" : opening ? city.subtitle + " · Малая Бронная" : city.subtitle;
    get("canvas").setAttribute("aria-label", "Прогулка · " + (opening ? "Патриаршие пруды" : city.name) + ". Стрелки или A и D для ходьбы, E у открытки.");
    get("#action span").hidden = !home;
    action.setAttribute("aria-label", home ? "Куда дальше в 2027 году?" : "Открыть открытку");
    document.title = "Five Stops to Midnight · " + city.name;
    action.onclick = () => {
      if (home) return future.click();
      const firstCard = collected.size === 0 && index === 0;
      collected.add(city.id);
      try {
        localStorage.setItem("five-stops:" + city.id, "1");
      } catch {}
      count();
      showCard(destination, index === 0 ? city.message : city.name + " · открытка в альбоме");
      setDestination(destinationIndex);
      if (firstCard) travelHint.textContent += ". Собирай открытки из каждого города, чтобы сохранить воспоминания о путешествии";
      openDialog(destinationIndex === 0 ? "Домой, в Москву" : "Следующая остановка");
    };
  }
  const start = get<HTMLButtonElement>("#cover button");
  const newGame = get<HTMLButtonElement>("#cover-restart");
  if (index || finished || collected.size) {
    start.textContent = "Продолжить";
    newGame.hidden = false;
  }
  cover.oncancel = (event) => event.preventDefault();
  cover.showModal();
  const restartFromCover = await new Promise<boolean>((resolve) => {
    start.onclick = () => resolve(false);
    newGame.onclick = () => restart.showModal();
    if (!newGame.hidden) {
      get("#confirm-restart").onclick = () => {
        restart.close();
        resolve(true);
      };
    }
  });
  start.disabled = newGame.disabled = true;
  prepareSound();
  if (restartFromCover || (!index && !finished)) startIntro();
  draw = await loadCity(route[restartFromCover ? 0 : index], !restartFromCover && finished);
  if (restartFromCover) resetJourney();
  get("#confirm-restart").onclick = restartGame;
  enterCity(true);
  traveling = true;
  cover.classList.add("opening");
  requestAnimationFrame(() => {
    Promise.all(cover.getAnimations().map((animation) => animation.finished)).finally(() => {
      cover.close();
      traveling = false;
    });
  });
  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const paused = traveling || journey.open || letter.open || bar.open || dialog.open || booking.open;
    const patriki = index === 0 && !finished;
    if (aside && now >= asideUntil) {
      aside = "";
      atBar = false;
    }
    if (!paused) arrival.advance(dt);
    if (!paused && route[index].id === "vienna") cafe.update(dt);
    if (!paused && resting && (held.has("ArrowRight") || held.has("KeyD") || held.has("touch1"))) walkOn.click();
    const end = (stage ? finale.width : route[index].width) - 76;
    const halfway = (route[index].start + end) / 2;
    const dir = paused || atBar || resting || cafe.seated || arrival.active || stage === 2 || stage === 3 ? 0 :
      phoneApproach ? Number(x < halfway) : walkingHome ? 1 :
      Number(held.has("ArrowRight") || held.has("KeyD") || held.has("touch1")) -
      Number(held.has("ArrowLeft") || held.has("KeyA") || held.has("touch0"));
    const prev = x;
    const remaining = introStep < introLines.length
      ? (introUntil - now) / 1000 + (introLines.length - introStep - 1) * 4.2 : 0;
    const speed = stage ? 76 : phoneApproach
      ? Math.max(16, Math.min(64, (halfway - x) / Math.max(0.1, remaining - 1.5))) : 108;
    x = Math.max(28, Math.min(phoneApproach ? halfway : end, x + dir * speed * dt));
    const midpoint = finale.midnight;
    let memory = "";
    if (stage === 1) {
      const start = route[index].start;
      const { progress, stop, pauseFraction, pauseLength } = snowfallWalk(midpoint - start, speed);
      x = start + (midpoint - start) * progress;
      if (stop >= 0) {
        const thoughts = memories[stop];
        const phrase = Math.floor(pauseFraction * thoughts.length);
        memory = thoughts[phrase];
        memoryRemaining = pauseLength * ((phrase + 1) / thoughts.length - pauseFraction) + 0.02;
      }
      if (line.textContent !== memory) {
        line.textContent = memory;
        speech.classList.toggle("memory", Boolean(memory));
      }
    }
    if (stage === 1 && x >= midpoint) {
      x = midpoint;
      line.textContent = "Ну вот и полночь…";
      stage = 2;
      startMoscow(stage);
    }
    if (stage === 2) {
      midnightTime += dt;
      const strike = midnightCount(midnightTime);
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
      if (!introUntil) introUntil = now + 3500;
      if (!aside && introStep < introLines.length && now >= introUntil) nextIntro(now);
      if (!notified && !phoneApproach && x >= halfway - 185) {
        phoneApproach = true;
        document.body.classList.add("phone-approach");
        release();
      }
      if (phoneApproach && !notified && x >= halfway && introStep >= introLines.length && !aside) {
        if (!ringAt) ringAt = now + 650;
      }
      if (ringAt && now >= ringAt) {
        ringAt = 0;
        notified = true;
        bookingAlert.hidden = false;
        playSound("phone", 0.72);
      }
      const phrase = aside || introLines[introStep] || "";
      if (line.textContent !== phrase) line.textContent = phrase;
    }
    if (!arrival.active)
      speech.hidden = !memory && !(patriki && (aside || introStep < introLines.length)) && !(stage === 2 && midnightTime < 3);
    if (stage === 4 && walkingHome && x >= finale.bench) {
      x = finale.bench;
      walkingHome = false;
      resting = true;
      stage = 5;
    }
    if (x === end) walkingHome = false;
    if (x !== prev) {
      face = dir;
      hint.hidden = true;
    }
    steps += Math.abs(x - prev);
    const pos = draw(
      x,
      face,
      x === prev ? 0 : steps,
      now / 1000,
      paused ? 0 : dt,
      !entry.hidden && entry.matches(":hover, :focus-visible"),
      finished && index === 0,
      stage >= 3 ? midnightTime : null,
      cafe,
      !table.hidden && table.matches(":hover, :focus-visible"),
      resting,
    );
    patrikiBar.hidden = !patriki || paused || phoneApproach || atBar || pos.patrikiBarX < 45 ||
      pos.patrikiBarX > innerWidth - 45 || Math.abs(pos.patrikiBarX - pos.heroX) > innerHeight * 0.32;
    patrikiBar.style.left = pos.patrikiBarX + "px";
    if (atBar) face = pos.patrikiBarX >= pos.heroX ? 1 : -1;
    const tableVisible = !paused && route[index].id === "vienna" &&
      pos.tableX > 0 && pos.tableX < innerWidth;
    table.hidden = !tableVisible || cafe.seated;
    table.style.left = pos.tableX + "px";
    table.style.setProperty("--label-shift", Math.max(85 - pos.tableX, Math.min(0, innerWidth - 85 - pos.tableX)) + "px");
    coffee.hidden = !tableVisible || !cafe.seated;
    if (!coffee.hidden) {
      coffee.textContent = cafe.label;
      coffee.style.left = Math.max(92, Math.min(innerWidth - 92, pos.tableX)) + "px";
    }
    pos.points.forEach((point, i) => {
      if (!markers[i]) {
        const button = document.createElement("button");
        button.dataset.point = point.name;
        button.setAttribute("aria-label", point.name);
        button.onclick = () => button.focus();
        document.body.append(button);
        markers.push(button);
      }
      const marker = markers[i];
      marker.hidden = point.x < 12 || point.x > innerWidth - 12 || paused;
      marker.style.left = point.x + "px";
      marker.style.top = point.y + "px";
      marker.style.width = point.width + "px";
      marker.style.height = point.height + "px";
    });
    if (!speech.hidden) {
      const margin = speech.offsetWidth / 2 + 8;
      speech.style.left = Math.max(margin, Math.min(innerWidth - margin, pos.heroX)) + "px";
    }
    entry.hidden = !pos.hotelWidth || pos.hotelX + pos.hotelWidth / 2 < 0 || pos.hotelX - pos.hotelWidth / 2 > innerWidth;
    entry.style.left = pos.hotelX + "px";
    entry.style.width = pos.hotelWidth + "px";
    const cardMargin = Math.max(27, innerHeight * 0.0425) + 4;
    walkOn.hidden = !resting;
    walkOn.style.left = Math.max(90, Math.min(innerWidth - 90, pos.heroX)) + "px";
    treeLetter.hidden = stage < 5 || pos.letterX < 24 || pos.letterX > innerWidth - 24;
    treeLetter.style.left = pos.letterX + "px";
    action.hidden = (stage > 0 && x < end) || pos.cardX > innerWidth - cardMargin;
    action.style.left = pos.cardX + "px";
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
run().catch(
  () => (hint.textContent = "Не удалось загрузить сцену. Обновите страницу."),
);
