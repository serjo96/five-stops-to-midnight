import { drawSeatedGuest } from "./vaso";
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
  ["Даша", "Блин. А как же кошер?"],
  ["Сергей", "Если что, я готов взять эту моральную дилемму на себя"],
];
const reactions: Line[][] = [
  [
    [
      "Даша",
      "Блядь, ну почему я всегда так делаю? У меня только что был выбор между кошером и ебучим ежом",
    ],
    [
      "Даша",
      "И я в итоге нарушаю кошер, чтобы не обидеть повара. Это же дичь!",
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
  ["Ещё один глоток. Как изменился вкус?", "Допить мартини"],
];
const pause = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function playGodBar(
  room: HTMLDialogElement,
  reveal: () => Promise<void>,
) {
  const [interior, palm, guests, staff] = await Promise.all(
    ["god-room", "god-palm", "vaso-guests", "vaso-staff"].map(async (file) => {
      const img = new Image();
      img.src = "./art/" + file + ".webp";
      await img.decode();
      return img;
    }),
  );
  // Keep the silhouettes solid against the illuminated counter.
  for (const sprite of [guests, staff]) {
    const layer = document.createElement("canvas");
    layer.width = sprite.width;
    layer.height = sprite.height;
    const ctx = layer.getContext("2d")!;
    ctx.drawImage(sprite, 0, 0);
    const pixels = ctx.getImageData(0, 0, layer.width, layer.height);
    for (let i = 3; i < pixels.data.length; i += 4) {
      pixels.data[i] = pixels.data[i] >= 128 ? 255 : 0;
    }
    ctx.putImageData(pixels, 0, 0);
    sprite.src = layer.toDataURL();
    await sprite.decode();
  }
  const canvas = room.querySelector("canvas")!;
  const g = canvas.getContext("2d")!;
  const name = room.querySelector(".god-dialogue strong")!;
  const words = room.querySelector(".god-dialogue p")!;
  const actions = room.querySelector<HTMLElement>(".god-actions")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let closeup = false,
    served = false,
    olive = true,
    sips = 0,
    approach = 0;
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
      const sw = staff.width / 4,
        sh = staff.height / 3;
      g.save();
      g.shadowColor = "#160b0b";
      g.shadowBlur = 3;
      g.drawImage(
        staff,
        progress > 0.7 ? sw : 0,
        0,
        sw,
        sh,
        191 - progress * 54,
        99,
        62,
        64,
      );
      g.restore();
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
      if (served) {
        for (const x of [163, 205]) {
          g.fillStyle = "#efe3c6";
          g.fillRect(x, 147, 12, 1);
          for (let i = 0; i < 5; i++) {
            g.fillStyle = i < sips * 2 ? "#ac8d78" : "#dfbb81";
            g.fillRect(x + i + 1, 148 + i, 10 - i * 2, 1);
          }
          g.fillStyle = "#e4ccb0";
          g.fillRect(x + 5, 153, 2, 6);
          g.fillRect(x + 2, 159, 8, 1);
        }
        if (olive) {
          g.fillStyle = "#ac8660";
          g.fillRect(183, 157, 11, 1);
          g.fillStyle = "#809040";
          g.fillRect(186, 155, 5, 4);
        }
      }
      const motion = Math.min(1, (now - gesture) / 680);
      for (const [i, x] of [150, 222].entries()) {
        g.save();
        g.translate(x, 196 - (still ? 0 : Math.max(0, 1 - time / 0.7) * 12));
        g.scale(i ? -0.8 : 0.8, 0.8);
        g.shadowColor = "#160b0b";
        g.shadowBlur = 3;
        drawSeatedGuest(
          g,
          guests,
          i,
          raised === i && motion < 1,
          still ? 0 : Math.sin(time * 2 + i) * 0.035,
        );
        g.restore();
      }
      if (handoff && motion < 1) {
        g.fillStyle = "#f19b38";
        g.fillRect(
          157 + Math.round(56 * motion),
          162 - Math.round(10 * Math.sin(motion * Math.PI)),
          6,
          3,
        );
      }
    }
    animation = requestAnimationFrame(draw);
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
        sips++;
        playSound("glass", 0.28);
      }
      await pause(680);
    }
    say([
      "Сергей",
      "Ну что, готова к следующему заведению? Там хотя бы не придётся нарушать кошер",
    ]);
    await choose(["Выйти в Chinatown"]);
  } finally {
    cancelAnimationFrame(animation);
    room.onkeydown = null;
  }
}
