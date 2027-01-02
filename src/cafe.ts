export const freeTable = 510;
export const guestTable = 616;
const menu = ["Венский меланж", "Торт «Захер»"];

const introduction = [
  "Даша: А что посоветуете посмотреть, кроме стандартной программы для туристов?",
  "Официант: Вы больше интересуетесь искусством или кино?",
  "Даша: А что, в Вене уже приходится выбирать?",
  "Официант: Только если у вас ограниченный бюджет.",
  "Даша: Ну, тогда с этим проблем у нас не будет.",
];
const orders = [
  [
    "Официант: Меланж для вас. Попробуйте первый глоток прямо через пенку.",
  ],
  [
    "Официант: Кусочек «Захера» со взбитыми сливками.",
    "Официант: Знаете, у нас даже несколько лет судились за право называть этот торт оригинальным.",
    "Даша: Серьёзные у вас тут конфликты.",
    "Официант: Вопрос национальной важности.",
  ],
];
const topics = [
  { label: "Джеймс Бонд", lines: [
    "Официант: Кстати, знаете, что в Вене снимали одного из Бондов?",
    "Даша: Какого именно?",
    "Официант: «Искры из глаз», с Тимоти Далтоном. Там даже Джон Барри появляется в кадре — дирижирует оркестром. Он же написал музыку к фильму.",
    "Официант: Вон дальше по улице висит афиша. Обратите внимание.",
  ] },
  { label: "«Третий человек»", lines: [
    "Даша: А что ещё интересного здесь снимали?",
    "Официант: «Третьего человека». Некоторые сцены снимали в Пратере, а знаменитую погоню — в городской канализации.",
    "Официант: У нас даже проводят экскурсии по этим тоннелям.",
    "Даша: Прекрасно. Приехать в одну из культурных столиц Европы и добровольно полезть в канализацию.",
    "Официант: Искусство требует жертв.",
    "Даша: Главное, чтобы не санитарных.",
  ] },
  { label: "Климт и искусство", lines: [
    "Даша: А где здесь можно посмотреть Климта?",
    "Официант: «Поцелуй» — в Верхнем Бельведере. А в витрине по соседству есть несколько репродукций. В том числе портрет, вокруг которого сняли «Женщину в золотом».",
    "Официант: Вам бы, кстати, хорошего гида. Такого, который и в искусстве разбирается, и про кино может часами рассказывать.",
    "Даша (про себя): Хм, а я знаю одного такого. Надо будет в следующий раз взять его с собой.",
  ] },
];

export function createCafe(dialog: HTMLDialogElement, speak: (lines: string[], done: () => void) => void) {
  let introduced = false;
  let state: "walking" | "seated" | "waiting" | "served" = "walking";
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
    introduced = false;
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
  function addChoice(label: string, select: () => void) {
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = () => {
      dialog.close();
      select();
    };
    choices.append(button);
  }

  function showMenu() {
    choices.replaceChildren();
    function heading(title: string) {
      const label = document.createElement("strong");
      label.textContent = title;
      choices.append(label);
    }
    heading("Заказать");
    menu.forEach((label, index) => addChoice(label, () => {
      dessertOrder = index === 1;
      state = "waiting";
      arrival = departure = 0;
    }));
    if (introduced) {
      heading("Спросить официанта");
      for (const topic of topics) {
        addChoice(topic.label, () => speak(topic.lines, showMenu));
      }
    } else {
      addChoice("Поговорить с официантом", () => speak(introduction, () => {
        introduced = true;
        showMenu();
      }));
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function interact() {
    if (state === "walking") {
      state = "seated";
      waiterX = freeTable + 44;
      arrival = departure = 0;
    } else if (state === "waiting") stand();
    else showMenu();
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
        speak(orders[dessertOrder ? 1 : 0], showMenu);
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
      return state === "waiting" ? "Встать" : "Меню";
    },
    get seated() {
      return state !== "walking";
    },
    get sipFrame() {
      const phase = servedTime % 6 - 1.8;
      return hasCoffee ? Math.max(0, Math.min(7, Math.floor(Math.min(phase, 1.8 - phase) * 12))) : 0;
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
