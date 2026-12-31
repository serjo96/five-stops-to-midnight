export const freeTable = 510;
export const guestTable = 616;
const menu = [
  {
    type: "coffee",
    title: "Кофе",
    items: [
      { label: "Венский меланж", lines: ["Меланж для вас. Под молочной пенкой ещё горячий кофе."] },
      { label: "Эспрессо", lines: ["Ваш эспрессо. Вот и стакан воды к нему."] },
      { label: "Капучино", lines: ["Капучино с корицей. Чувствуете, как пахнет?"] },
    ],
  },
  {
    type: "dessert",
    title: "Десерты",
    items: [
      { label: "Торт «Захер»", lines: ["Кусочек «Захера» и немного взбитых сливок. Попробуйте вместе!"] },
      { label: "Яблочный штрудель", lines: ["Штрудель ещё тёплый. Яблоки сегодня особенно сочные."] },
    ],
  },
  {
    type: "talk",
    title: "Спросить официанта",
    items: [
      {
        label: "Что за Джеймс Бонд тут?",
        lines: [
          "В Вене снимали «Искры из глаз» с Тимоти Далтоном. Помните сцену, где пары вальсируют? Дирижёра сыграл Джон Барри, композитор фильмов о Бонде.",
          "Вон дальше по улице висит афиша. Присмотритесь к ней, когда будете проходить мимо.",
        ],
      },
      {
        label: "Как звучит Вена в кино?",
        lines: [
          "В «Третьем человеке» Вена звучит как цитра. Режиссёр Кэрол Рид услышал Антона Караса за игрой в венской таверне и пригласил его написать музыку к фильму.",
        ],
      },
      {
        label: "Зачем к кофе подают воду?",
        lines: ["Попробуйте глоток воды перед первым глотком кофе. Так легче уловить вкус. А стакан я вам ещё раз наполню, если захотите посидеть подольше."],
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
  let target = guestTable;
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
    target = guestTable;
    arrival = departure = 0;
    servedGuest = false;
  }

  function stand() {
    dialog.close();
    state = "walking";
    hasCoffee = hasDessert = false;
    target = guestTable;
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
        if (group.type === "talk") {
          speak(lines);
          return;
        }
        response = lines;
        dessertOrder = group.type === "dessert";
        state = "waiting";
        target = freeTable;
        arrival = departure = 0;
      };
      choices.append(button);
    }
  }

  function interact() {
    if (state === "walking") state = "seated";
    else if (state === "waiting") stand();
    else {
      dialog.showModal();
      dialog.scrollTop = 0;
    }
  }

  function update(dt: number) {
    elapsed += dt;
    if (state === "served") servedTime += dt;
    if (departure > 0) {
      departure = Math.max(0, departure - dt);
      if (!departure) {
        arrival = 0;
        target = guestTable;
      }
    } else if (state === "waiting" || (!servedGuest && elapsed > 1.5)) {
      const distance = target + 36 - waiterX;
      waiterX += Math.sign(distance) * Math.min(Math.abs(distance), dt * 68);
      if (Math.abs(distance) < 0.5) {
        arrival += dt;
        if (arrival >= 1.1) {
          if (target === freeTable) {
            state = "served";
            if (dessertOrder) hasDessert = true;
            else hasCoffee = true;
            speak(response);
            servedTime = 0;
          }
          else servedGuest = true;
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
        arrival > 0 || ((servedGuest || state === "served") && waiterX < 716 && state !== "waiting")
      );
    },
    get pose() {
      return arrival === 0 || arrival >= 1.1 ? 3 : arrival < 0.45 ? 1 : 2;
    },
    get goingLeft() {
      return (
        state === "waiting" || (!servedGuest && elapsed > 1.5) || departure > 0
      );
    },
  };
}

export type Cafe = ReturnType<typeof createCafe>;
