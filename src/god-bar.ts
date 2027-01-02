import { playSound } from "./wheel-sound";

const cocktails = [
  {
    label: "Мартини с морским ежом",
    name: "Uni Martini",
    art: "uni",
    flavor: "Крепкий, солоноватый",
    bite: "Морской ёж и копчёная оливка",
  },
  {
    label: "С апельсином",
    name: "Citrus Highball",
    art: "citrus",
    flavor: "Лёгкий, цитрусовый",
    bite: "Цукат из апельсиновой цедры",
  },
  {
    label: "С цветами",
    name: "Hibiscus Sour",
    art: "flower",
    flavor: "Цветочный, с кислинкой",
    bite: "Рисовый крекер с гибискусом",
  },
];
const advice = "Что посоветуете?";
const concept =
  "У нас немного необычная концепция. Каждый коктейль сопровождается специальной закуской, которая раскрывает его вкус";
type Line = readonly [string, string];
const introduction: Line[] = [
  ["Бармен", "У нас есть целый ритуал для мартини с морским ежом."],
  [
    "Бармен",
    "Прежде чем попробовать коктейль, вам обязательно нужно съесть морского ежа",
  ],
  [
    "Бармен",
    "Затем сделать глоток мартини, попробовать копчёную оливку и снова вернуться к коктейлю",
  ],
  ["Даша", "Интересно. Давайте попробуем"],
];
const dilemma: Line[] = [
  ["Даша", "Блин, а он же некошерный!"],
  ["Сергей", "Если что, я готов взять эту моральную дилемму на себя"],
];
const reactions: Line[][] = [
  [
    [
      "Даша",
      "Блядь, ну почему я всегда так делаю? У меня только что был выбор между кашрутом и ебучим ежом!",
    ],
    [
      "Даша",
      "И я в итоге съела этого ежа, чтобы не обидеть повара. Это же дичь!",
    ],
    ["Сергей", "Следующего ежа давай мне, мы справимся"],
  ],
  [
    ["Даша", "Всё-таки ухажёров я выбирать умею"],
    [
      "Сергей",
      "А мне, кажется, пора научиться выбирать бары без моральных дилемм",
    ],
  ],
];
const tasting = [
  ["Теперь первый глоток.", "Попробовать мартини"],
  ["А теперь — копчёная оливка.", "Съесть оливку"],
  ["А теперь ещё глоток.", "Допить мартини"],
];
const afterTasting: Line[] = [
  ["Бармен", "Ну как, изменился вкус?"],
  [
    "Даша",
    "Ого! Сначала мартини был такой резкий, а после оливки стал мягче. И теперь ещё дымком отдаёт.",
  ],
  [
    "Сергей",
    "Ну что, в следующий раз ты выбираешь бар?",
  ],
  ["Даша", "Нет, ты. Мне теперь интересно, куда ты меня ещё заведёшь."],
];
const pause = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function playGodBar(
  room: HTMLDialogElement,
  reveal: () => Promise<void>,
  revisit: boolean,
) {
  const [interior, palm] = await Promise.all(
    ["god-counter", "god-palm"].map(
      async (file) => {
        const img = new Image();
        img.src = "./art/" + file + ".webp";
        await img.decode();
        return img;
      },
    ),
  );
  const canvas = room.querySelector("canvas")!;
  const g = canvas.getContext("2d")!;
  g.setTransform(3, 0, 0, 3, 0, 0);
  const name = room.querySelector(".god-dialogue strong")!;
  const words = room.querySelector(".god-dialogue p")!;
  const actions = room.querySelector<HTMLElement>(".god-actions")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let closeup = false;
  let gesture = 0;
  let tastingStep = -1;
  let animation = 0;
  function draw(now: number) {
    const progress = still ? 1 : Math.min(1, (now - gesture) / 680);
    const motion = Math.sin(progress * Math.PI);
    if (closeup) {
      g.drawImage(palm, 0, 0, 384, 256);
    } else {
      const zoom = 1 + 0.035 * motion;
      const focus = tastingStep === 1 ? 310 : 244;
      g.drawImage(interior, -focus * (zoom - 1), -140 * (zoom - 1), 384 * zoom, 256 * zoom);
    }
    if (progress < 1) animation = requestAnimationFrame(draw);
  }
  function animateGesture() {
    cancelAnimationFrame(animation);
    gesture = performance.now();
    draw(gesture);
  }
  function say([speaker, text]: Line) {
    name.textContent = speaker;
    words.textContent = text;
  }
  function choose(labels: string[], menu = false): Promise<number> {
    return new Promise((resolve) => {
      actions.replaceChildren();
      actions.classList.toggle("is-menu", menu);
      labels.forEach((label, index) => {
        const button = document.createElement("button");
        if (menu && index < cocktails.length) {
          const img = new Image();
          img.src = "./art/god-" + cocktails[index].art + ".webp";
          img.alt = "";
          const cocktail = cocktails[index];
          const description = document.createElement("span");
          const detail = document.createElement("small");
          detail.textContent = cocktail.flavor + " · " + cocktail.bite;
          description.append(label, detail);
          button.append(img, description);
        } else {
          button.append(label);
        }
        button.onclick = () => {
          actions.replaceChildren();
          resolve(index);
        };
        actions.append(button);
      });
      actions.querySelector("button")?.focus({ preventScroll: true });
    });
  }
  async function talk(lines: Line[]) {
    for (const line of lines) {
      say(line);
      await choose(["Дальше"]);
    }
  }
  room.oncancel = (e) => e.preventDefault();
  room.onkeydown = (e) => {
    if (e.code !== "KeyE" || e.repeat) return;
    const button =
      actions.querySelector<HTMLButtonElement>("button:focus") ??
      (actions.childElementCount === 1
        ? actions.querySelector("button")
        : null);
    button?.click();
  };
  room.style.opacity = "0";
  room.showModal();
  draw(performance.now());
  try {
    await reveal();
    let explained = false;
    while (true) {
      say(["Бармен", "Какой коктейль вам показать?"]);
      const selected = await choose(
        [...cocktails.map((c) => c.label), advice, ...(revisit ? ["← На улицу"] : [])],
        true,
      );
      if (selected > cocktails.length) return;
      if (!explained) {
        await talk([["Бармен", concept]]);
        explained = true;
      }
      const recommended = selected === cocktails.length;
      const cocktail = recommended ? cocktails[0] : cocktails[selected];
      say([
        "Бармен",
        recommended
          ? "Попробуйте мартини с морским ежом. Сначала ёж, потом глоток мартини и копчёная оливка."
          : cocktail.label + " · " + cocktail.bite,
      ]);
      if (
        cocktail === cocktails[0] &&
        (await choose(["Попробуем", "К меню"])) === 0
      )
        break;
      if (cocktail !== cocktails[0]) await choose(["К меню"]);
    }
    await talk(introduction);
    say(["Бармен", "Даша, протяните ладонь."]);
    animateGesture();
    playSound("shaker", 0.5);
    await pause(950);
    closeup = true;
    draw(performance.now());
    canvas.setAttribute(
      "aria-label",
      "На раскрытой ладони Даши морской ёж. Рядом Uni Martini и копчёная оливка.",
    );
    say(["", ""]);
    await pause(850);
    await talk(dilemma);
    say(["Даша", "Как поступить?"]);
    const choice = await choose(["Съесть морского ежа", "Отдать ежа ухажёру"]);
    closeup = false;
    animateGesture();
    const action = choice
      ? "Даша передаёт ежа Сергею. Он пробует закуску."
      : "Даша подносит ладонь к губам и пробует ежа.";
    canvas.setAttribute("aria-label", action);
    say(["", action]);
    await pause(950);
    await talk(reactions[choice]);
    for (const [i, [hint, label]] of tasting.entries()) {
      say(["Бармен", hint]);
      await choose([label]);
      tastingStep = i;
      animateGesture();
      if (i !== 1) playSound("glass", 0.28);
      await pause(680);
    }
    await talk(afterTasting);
    say([
      "Сергей",
      "Тогда пошли. Тут недалеко есть крыша с видом на весь Чайнатаун.",
    ]);
    await choose(["Выйти в Chinatown"]);
  } finally {
    cancelAnimationFrame(animation);
    room.onkeydown = null;
  }
}
