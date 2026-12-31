import { playSound } from "./wheel-sound";

const cocktails = [
  {
    label: "Мартини с морским ежом",
    name: "Uni Martini",
    art: "uni",
    bite: "Морской ёж и копчёная оливка",
  },
  {
    label: "С апельсином",
    name: "Citrus Highball",
    art: "citrus",
    bite: "Цукат из апельсиновой цедры",
  },
  {
    label: "С цветами",
    name: "Hibiscus Sour",
    art: "flower",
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
    "Слушай, а ведь из всего этого ритуала тебе больше всего понравилась оливка.",
  ],
  ["Даша", "Да! И её даже на ладонь класть не пришлось."],
];
const pause = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function playGodBar(
  room: HTMLDialogElement,
  reveal: () => Promise<void>,
) {
  const [interior, palm, dasha, sergey, bartender] = await Promise.all(
    ["god-room", "god-palm", "god-dasha", "god-sergey", "god-bartender"].map(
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
  let closeup = false,
    served = false,
    olive = true,
    approach = 0;
  let speakingSince = 0;
  let raised = -1,
    handoff = false,
    gesture = 0;
  const began = performance.now();
  let animation = 0;
  function draw(now: number) {
    const time = (now - began) / 1000;
    g.imageSmoothingEnabled = false;
    g.drawImage(closeup ? palm : interior, 0, 0, 384, 256);
    if (!closeup) {
      const progress = approach ? Math.min(1, (now - approach) / 800) : 0;
      const bartenderX = Math.round(260 - progress * 81);
      const bartenderWidth = (66 * bartender.width) / bartender.height;
      g.drawImage(
        bartender,
        bartenderX - bartenderWidth / 2,
        93,
        bartenderWidth,
        66,
      );
      // Occlude the bartender below the back edge of the counter.
      const cut = (interior.height * 157) / 256;
      g.drawImage(
        interior,
        0,
        cut,
        interior.width,
        interior.height - cut,
        0,
        157,
        384,
        99,
      );
      if (served && olive) {
        g.fillStyle = "#ac8660";
        g.fillRect(183, 157, 11, 1);
        g.fillStyle = "#809040";
        g.fillRect(186, 155, 5, 4);
      }
      const motion = Math.min(1, (now - gesture) / 680);
      // The hips sit 64 units below the sprite top, on the stool rims at y=181.
      for (const [i, guest] of [dasha, sergey].entries()) {
        const width = (guest.width * 96) / guest.height;
        const seat = i === 0 ? 152 : 209;
        const settle = still ? 0 : Math.max(0, 1 - time / 0.7) * 9;
        const lean =
          raised === i && motion < 1 ? Math.sin(motion * Math.PI) : 0;
        g.save();
        g.translate(seat, 181 - settle);
        const speaking = name.textContent === (i === 0 ? "Даша" : "Сергей");
        const beat = Math.min(1, (now - speakingSince) / 850);
        const emphasis =
          !still && speaking ? Math.sin(beat * Math.PI) * 0.025 : 0;
        g.rotate((i ? -1 : 1) * (lean * 0.1 + emphasis));
        g.drawImage(guest, -width / 2, -64, width, 96);
        g.restore();
      }
      if (handoff && motion < 1) {
        g.fillStyle = "#f19b38";
        g.fillRect(
          162 + Math.round(31 * motion),
          168 - Math.round(10 * Math.sin(motion * Math.PI)),
          6,
          3,
        );
      }
    }
    animation = requestAnimationFrame(draw);
  }
  function say([speaker, text]: Line) {
    speakingSince = performance.now();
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
          button.append(img);
        }
        button.append(label);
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
        [...cocktails.map((c) => c.label), advice],
        true,
      );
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
    approach = performance.now();
    playSound("shaker", 0.5);
    await pause(950);
    closeup = true;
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
    served = true;
    raised = choice;
    handoff = choice === 1;
    gesture = performance.now();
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
      handoff = false;
      raised = 0;
      gesture = performance.now();
      if (i === 1) olive = false;
      else {
        playSound("glass", 0.28);
      }
      await pause(680);
    }
    await talk(afterTasting);
    say([
      "Сергей",
      "Ну что, готова к следующему заведению? Там хотя бы не придётся нарушать кашрут.",
    ]);
    await choose(["Выйти в Chinatown"]);
  } finally {
    cancelAnimationFrame(animation);
    room.onkeydown = null;
  }
}
