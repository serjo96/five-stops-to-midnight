export const freeTable = 510;
export const guestTable = 616;
const menu = [
  {
    type: "order",
    title: "Заказать",
    items: [
      { label: "Венский меланж", lines: ["Меланж для вас. Попробуйте первый глоток прямо через пенку."] },
      { dessert: true, label: "Торт «Захер»", lines: ["Кусочек «Захера» со взбитыми сливками. Под шоколадом тонкий слой абрикосового джема."] },
    ],
  },
  {
    type: "talk",
    title: "Спросить официанта",
    items: [
      {
        label: "Что за Джеймс Бонд тут?",
        lines: [
          "В Вене снимали «Искры из глаз». Там есть сцена с вальсом. Знаете, кто дирижирует оркестром? Сам Джон Барри, который написал музыку к фильму!",
          "Вон справа по улице висит афиша. Присмотритесь к ней, когда будете проходить мимо.",
        ],
      },
      {
        label: "Где снимали «Третьего человека»?",
        lines: [
          "Помните, как Орсон Уэллс смотрит вниз из кабинки колеса обозрения? Это наш Пратер. А сцену погони снимали под городом, в канализации.",
          "У нас даже экскурсия есть по тем самым тоннелям. Только я бы на вашем месте начал с колеса.",
        ],
      },
      {
        label: "Где увидеть «Поцелуй» Климта?",
        lines: [
          "В Верхнем Бельведере. А пока взгляните на витрину по соседству. Там есть «Поцелуй» и ещё один золотой портрет Климта. Узнаете героиню фильма «Женщина в золотом»?",
          "Впрочем, вам бы хорошего гида. Такого, который и про картины знает всё, и про кино.",
        ],
        reply: "Хм, а я знаю одного такого. Надо будет в следующий раз взять его с собой.",
      },
    ],
  },
] as const;

export function createCafe(speak: (lines: string[]) => void, dialog: HTMLDialogElement) {

  let state: "walking" | "seated" | "waiting" | "served" = "walking";
  let response: string[] = [];
  let hasCoffee = false;
  let hasDessert = false;
  let dessertOrder = false;
  let elapsed = 0;
  let waiterX = 716;

  let arrival = 0;
  let servedGuest = false;
  let departure = 0;
  let servedTime = 0;

  function reset() {
    dialog.close();
    hasCoffee = hasDessert = false;
    state = "walking";
    elapsed = 0;
    waiterX = 716;

    arrival = departure = 0;
    servedGuest = false;
  }

  function stand() {
    dialog.close();
    state = "walking";
    hasCoffee = hasDessert = false;

    arrival = departure = 0;
  }

  dialog.querySelector("button")!.onclick = stand;
  const choices = dialog.querySelector("div")!;
  for (const group of menu) {
    const heading = document.createElement("strong");
    heading.textContent = group.title;
    choices.append(heading);
    for (const item of group.items) {
      const button = document.createElement("button");
      button.textContent = item.label;
      button.onclick = () => {
        dialog.close();
        const lines = item.lines.map(line => "Официант: " + line);
        if ("reply" in item) lines.push("Даша (про себя): " + item.reply);
        if (group.type === "talk") {
          speak(lines);
          return;
        }
        response = lines;
        dessertOrder = "dessert" in item;
        state = "waiting";
        arrival = departure = 0;
      };
      choices.append(button);
    }
  }

  function interact() {
    if (state === "walking") {
      state = "seated";
      waiterX = freeTable + 44;
      arrival = departure = 0;
    } else if (state === "waiting") stand();
    else {
      dialog.showModal();
      dialog.scrollTop = 0;
    }
  }

  function update(dt: number) {
    elapsed += dt;
    if (state === "served") servedTime += dt;
    if (state === "waiting") {
      arrival += dt;
      if (arrival >= 1.1) {
        state = "served";
        if (dessertOrder) hasDessert = true;
        else hasCoffee = true;
        speak(response);
        servedTime = 0;
        arrival = 0;
      }
      return;
    }
    if (state !== "walking") return;
    if (departure > 0) {
      departure = Math.max(0, departure - dt);
      if (!departure) arrival = 0;
    } else if (!servedGuest && elapsed > 1.5) {
      const distance = guestTable + 36 - waiterX;
      waiterX += Math.sign(distance) * Math.min(Math.abs(distance), dt * 68);
      if (Math.abs(distance) < 0.5) {
        arrival += dt;
        if (arrival >= 1.1) {
          servedGuest = true;
          departure = 1;
        }
      }
    } else {
      waiterX = Math.min(716, waiterX + dt * 38);
      if (waiterX === 716) arrival = 0;
    }
  }

  return {
    reset,
    interact,
    update,
    get label() {
      return state === "waiting" ? "Встать" : "Меню и разговор";
    },
    get seated() {
      return state !== "walking";
    },
    get sip() {
      return hasCoffee && servedTime % 6 > 1.8 && servedTime % 6 < 3.6;
    },
    get hasCoffee() { return hasCoffee; },
    get hasDessert() { return hasDessert; },
    get guestCoffee() {
      return servedGuest;
    },
    get waiterX() {
      return waiterX;
    },
    get serving() {
      return (
        arrival > 0 || state !== "walking"
      );
    },
    get pose() {
      return arrival === 0 || arrival >= 1.1 ? 3 : arrival < 0.45 ? 1 : 2;
    },
    get goingLeft() {
      return (
        state !== "walking" || (!servedGuest && elapsed > 1.5 && waiterX >= guestTable + 36) || departure > 0
      );
    },
  };
}

export type Cafe = ReturnType<typeof createCafe>;
