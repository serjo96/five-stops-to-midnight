import { playSound, ringVasoBell, vasoParty, vasoPartyPlaying } from "./wheel-sound";

const dasha = 229, host = 306, guest = 488;
const greeting = [
  { speaker: host, text: "— Hola, hola, señorita! Добро пожаловать в чудесный Бангкок!" },
  { speaker: dasha, text: "— Я думала, начнём с чего-нибудь местного. А мы почему-то начали с испанского!" },
  { speaker: host, text: "— Это небольшой аперитив перед богемной жизнью. Чтобы Бангкок тебя не так пугал." },
];
const atCounter = [
  { speaker: host, text: "Ну что, добро пожаловать на бангкокские Патрики" },
  { speaker: dasha, text: "Посмотрим, насколько они соответствуют московским" },
  { speaker: dasha, text: "— Тогда начнём с аперитива. Что посоветуете?" },
  { speaker: host, text: "— Я бы взял негрони. И давай закажем что-нибудь перекусить. Для начала в самый раз." },
  { speaker: dasha, text: "— Хорошо, давай начнём с коктейля!" },
];
const conversation = [
  { speaker: host, text: "Ну как тебе здесь?" },
  { speaker: dasha, text: "Ладно, признаю, не всё так безнадёжно у вас в Бангкоке." },
];
const negroni = [
  [
    { speaker: dasha, text: "О, хороший. Не пожалели алкоголя." },
    { speaker: host, text: "Смотрю, с тобой можно сразу пропускать раздел с лёгкими коктейлями." },
    { speaker: dasha, text: "Абсолютно." },
  ],
  [
    { speaker: host, text: "Ну что, повторим?" },
    { speaker: dasha, text: "А у нас были другие планы?" },
  ],
  [
    { speaker: host, text: "Такими темпами я скоро вообще не смогу тебе ни в чём отказывать." },
  ],
  [
    { speaker: dasha, text: "Так, надо запомнить, после какого негрони ты становишься таким сговорчивым." },
  ],
  [
    { speaker: host, text: "Кажется, сегодня у нас с тобой особенно насыщенная культурная программа." },
    { speaker: dasha, text: "Негрони был хорош. Но может, закажем ещё что-нибудь другое?" },
  ],
];
const specialOffer = [
  { speaker: dasha, text: "Смотри, за сто долларов можно угостить весь бар шотами, и они ещё Макарену станцуют!" },
  { speaker: host, text: "Ну как такое можно пропустить?" },
];
const introductions = [
  { speaker: guest, text: "Servus! Это ваших рук дело?" },
  { speaker: dasha, text: "Да! Не удержалась." },
  { speaker: guest, text: "Мы вообще-то сами собирались это сделать. Вы нас опередили!" },
  { speaker: dasha, text: "А вы откуда?" },
  { speaker: guest, text: "Мы из Австрии." },
  { speaker: host, text: "Я Сергей, это Даша. Присоединяйтесь!" },
];
const invitation = [
  { speaker: host, text: "Слушайте, я тут знаю одно место. Прямо как из «Великого Гэтсби»." },
  { speaker: dasha, text: "Продолжаем вечер роскоши?" },
  { speaker: host, text: "А у нас сегодня есть другие варианты?" },
];

export function drawSeatedGuest(g: CanvasRenderingContext2D, guests: HTMLImageElement, i: number, raised: boolean, nod: number) {
  const w = guests.width / 4, h = guests.height / 2;
  const sy = raised ? h : 0;
  drawNoddingPose(g, guests, i * w, sy, w, h, nod);
}

function drawNoddingPose(
  g: CanvasRenderingContext2D, guests: HTMLImageElement,
  sx: number, sy: number, w: number, h: number, nod: number,
) {
  // Keep the sprite continuous. The head sways, tapering to zero at the neck.
  const rows = 115;
  const head = 35;
  for (let row = 0; row < head; row++) {
    const shift = Math.round(nod * (head - row));
    g.drawImage(guests, sx, sy + row * h / rows, w, h / rows,
      -57 + shift, row - 67, 114, 1);
  }
  g.drawImage(guests, sx, sy + head * h / rows, w, h * (rows - head) / rows,
    -57, head - 67, 114, rows - head);
}

export function createVaso(
  room: HTMLDialogElement,
  unlock: () => void,
  leave: (firefly: boolean) => void,
) {
  const canvas = room.querySelector("canvas")!;
  const g = canvas.getContext("2d")!;
  const caption = room.querySelector("p")!;
  const actions = room.querySelector<HTMLElement>(".vaso-actions")!;
  const exit = room.querySelector<HTMLButtonElement>(".vaso-exit")!;
  const art = [
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
  ];
  const [background, guests, staff, hero, friends, toastFrames, sergey] = art;
  const keys = new Set<string>();
  let mode = "walk",
    x = 90,
    face = 1,
    time = 0,
    age = 0,
    steps = 0;
  let zoom = 1,
    center = 270,
    served = false,
    negroniOrders = 0,
    offerRead = false,
    celebrated = false,
    met = false;
  let previous = 0,
    sitting = false;
  const partyLength = 10;
  let partyStart = 0;
  const approachDuration = 2.4;
  const approachStart = partyLength - approachDuration - 1.4;
  let showCompleted = false;
  let introductionsCompleted = false;

  async function load() {
    await Promise.all(
      art.map(async (img, i) => {
        if (!img.src)
          img.src =
            "./art/" +
            [
              "vaso-room.webp",
              "vaso-guests.webp",
              "vaso-staff.webp",
              "summer.png",
              "vaso-walk.webp",
              "vaso-toast.webp",
              "vaso-sergey.webp",
            ][i];
        await img.decode();
      }),
    );
  }
  function show(message: string, ...options: [string, () => void][]) {
    caption.removeAttribute("role");
    caption.removeAttribute("tabindex");
    caption.onclick = caption.onkeydown = null;
    caption.textContent = message;
    actions.replaceChildren();
    for (const [title, fn] of options) {
      const button = document.createElement("button");
      button.textContent = title;
      button.onclick = fn;
      actions.append(button);
    }
  }
  function change(next: string) {
    mode = next;
    keys.clear();
    age = 0;
    show("");
  }
  // Check the mode before an action button can start a new conversation.
  room.addEventListener("click", (event) => {
    if (mode !== "talk" || !(event.target instanceof Element)) return;
    if (event.target.closest("button") || caption.contains(event.target)) return;
    caption.click();
  }, { capture: true });
  let speaker = host;
  function speak(lines: typeof greeting, done: () => void, i = 0) {
    change("talk");
    speaker = lines[i].speaker;
    show(lines[i].text);
    const name = document.createElement("strong");
    name.textContent = speaker === dasha ? "Даша" : speaker === host ? "Сергей" : "Австриец";
    caption.prepend(name);
    caption.setAttribute("role", "button");
    caption.tabIndex = 0;
    caption.onclick = () => i + 1 < lines.length ? speak(lines, done, i + 1) : done();
    caption.onkeydown = event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (!event.repeat) caption.click();
      }
    };
    caption.focus();
  }
  function menu() {
    sitting = true;
    change("seated");
    const options: [string, () => void][] = [
      ["Поговорить", () => speak(conversation, menu)],
    ];
    if (showCompleted && !met) options.push(["Встать", () => {
      sitting = false;
      walk();
    }]);
    options.push(["Заказать негрони", () => change("mix")]);
    if (!offerRead) {
      options.push(["Посмотреть меню", () => speak(specialOffer, () => {
        offerRead = true;
        menu();
      })]);
    } else {
      options.push([
        celebrated ? "Повторить Макарену" : "Устроить Макарену",
        () => {
          change("bell");
          exit.disabled = true;
          ringVasoBell();
        },
      ]);
    }
    if (celebrated && !met) options.push(["Познакомиться", introduce]);
    if (met) options.push(["Продолжить вечер в Firefly", () => leave(true)]);
    show("", ...options);
  }
  function introduce() {
    speak(introductions, () => {
      change("pause");
      exit.disabled = true;
      playSound("glass");
    });
  }
  function walk() {
    change("walk");
    for (const [label, direction] of [
      ["←", "left"],
      ["→", "right"],
    ]) {
      const button = document.createElement("button");
      button.textContent = label;
      button.setAttribute(
        "aria-label",
        direction === "left" ? "Идти влево" : "Идти вправо",
      );
      button.onpointerdown = (e) => {
        button.setPointerCapture(e.pointerId);
        keys.add(direction);
      };
      button.onlostpointercapture = () => keys.delete(direction);
      actions.append(button);
    }
  }
  exit.onclick = () => {
    if (showCompleted && !exit.disabled) leave(false);
  };
  room.oncancel = (e) => {
    e.preventDefault();
    exit.click();
  };
  room.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.code === "KeyD") keys.add("right");
    if (e.key === "ArrowLeft" || e.code === "KeyA") keys.add("left");
    if (e.code === "KeyE" && !e.repeat && mode === "walk") actions.querySelector<HTMLButtonElement>(".sit-down")?.click();
    if (mode !== "walk" && e.code === "KeyE" && !e.repeat)
      (mode === "talk" ? caption : actions.querySelector("button"))?.click();
  };
  room.onkeyup = (e) => {
    if (e.key === "ArrowRight" || e.code === "KeyD") keys.delete("right");
    if (e.key === "ArrowLeft" || e.code === "KeyA") keys.delete("left");
  };
  window.addEventListener("blur", () => keys.clear());

  function counterTop(x: number) {
    return Math.round(205 - 12 * ((x - 312) / 227) ** 2);
  }
  function drawNegroni(x: number) {
    const bottom = counterTop(x) + 10;
    g.drawImage(toastFrames, 146, 73, 17, 20, x - 4, bottom - 10, 8, 10);
  }
  function rect(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function stool(x: number, y: number, facingLeft: boolean) {
    g.save();
    g.translate(x, y);
    if (facingLeft) g.scale(-1, 1);
    // The chair back sits behind the hips. The footrest projects under the shoes.
    for (const leg of [-20, 7]) {
      rect(leg, 0, 4, 46, "#422526");
      rect(leg + 1, 0, 2, 45, "#b7763e");
    }
    rect(-19, 26, 29, 3, "#63352a");
    rect(-18, 40, 39, 3, "#482820");
    rect(-18, 40, 39, 1, "#bc8054");
    rect(-23, -5, 37, 8, "#28191c");
    rect(-22, -5, 35, 2, "#655046");
    rect(-24, -25, 6, 26, "#542d20");
    rect(-23, -24, 3, 21, "#b47844");
    rect(-25, -26, 8, 4, "#3b2220");
    rect(-24, -26, 6, 1, "#e6aa66");
    g.restore();
  }
  function counter() {
    for (let i = 0; i < 454; i++) {
      const x = i + 85;
      const y = counterTop(x);
      rect(x, y, 1, 62, "#351d22");
      rect(x, y + 17, 1, 40, i % 6 < 2 ? "#4e2923" : "#75402a");
      rect(x, y + 18, 1, 2, "#e09648");
      rect(x, y, 1, 15, i % 23 < 4 ? "#f6d59c" : "#ffe5b8");
      rect(x, y + 14, 1, 4, "#b57a55");
      rect(x, y + 13, 1, 1, "#fff7d0");
    }
    for (const x of [122, 177, 243, 336, 390, 460, 512]) {
      const y = 207 - 12 * ((x - 312) / 227) ** 2;
      rect(x - 11, y, 22, 7, "#fff1da");
      rect(x - 9, y + 1, 7, 1, "#ad3030");
      rect(x + 8, y - 8, 1, 9, "#fff7db");
      rect(x + 5, y - 14, 7, 8, "#fffae591");
      rect(x + 6, y - 10, 5, 3, "#b53237");
    }
    drawBell();
  }
  function drawBell() {
    const ringing = mode === "bell";
    const swing = ringing ? Math.sin(age * 17) * Math.exp(-age * 1.9) : 0;
    const pull = ringing ? Math.sin(Math.min(1, age * 3) * Math.PI) : 0;
    // Wooden frame and brass fittings.
    rect(289, 202, 43, 5, "#48211c");
    rect(290, 202, 41, 2, "#ce8248");
    for (const x of [291, 326]) {
      rect(x, 160, 5, 43, "#51291c");
      rect(x + 1, 161, 2, 41, "#ac6435");
      rect(x + 1, 162, 2, 2, "#ffcf6a");
    }
    rect(289, 158, 44, 5, "#552a1e");
    rect(290, 158, 42, 2, "#d89658");
    g.save();
    g.translate(311, 163);
    g.rotate(swing * 0.19);
    rect(-2, 0, 4, 6, "#e3a449");
    rect(-5, 5, 10, 3, "#ffde80");
    rect(-8, 8, 16, 4, "#c37c2c");
    rect(-10, 12, 20, 8, "#d69634");
    rect(-12, 20, 24, 4, "#a65b23");
    rect(-14, 24, 28, 3, "#ffdc76");
    rect(-13, 27, 26, 2, "#6b391c");
    rect(-7, 10, 3, 13, "#ffdf83");
    rect(-4, 9, 2, 14, "#fff5b8");
    rect(5, 10, 3, 12, "#8b4c22");
    rect(-11, 22, 22, 1, "#ffe892");
    rect(-2, 28, 4, 4, "#d99536");
    const ropeX = Math.round(-pull * 8);
    for (let j = 0; j < 9; j++)
      rect(ropeX * j / 9, 31 + j, 2, 1, j % 2 ? "#e8c396" : "#875436");
    if (ringing) {
      rect(ropeX - 6, 36, 8, 6, "#dc965c");
      rect(ropeX - 5, 36, 6, 2, "#ffca8c");
    }
    g.restore();
  }
  function draw(delta: number) {
    const width = canvas.width,
      height = canvas.height;
    const scale = Math.min(width / 620, height / 310);
    const party = mode === "party";
    const intensity = party ? Math.min(1, Math.max(0, (partyLength - age) / 1.4)) : 0;

    const z = scale * zoom;
    g.resetTransform();
    g.clearRect(0, 0, width, height);
    g.setTransform(
      z,
      0,
      0,
      z,
      width / 2 - center * z,
      height / 2 - (155 + 24 * (zoom - 1) + (width > height ? 25 : 0)) * z,
    );
    g.imageSmoothingEnabled = false;
    g.drawImage(background, 0, 0, 620, 310);
    const beat = Math.floor((age * 103) / 60);

    if (!party && mode !== "bell" && Math.floor(time / 7) !== Math.floor((time - delta) / 7))
      playSound("glass", 0.16);
    for (let i = 0; i < 3; i++) {
      const pose = party
        ? [1, 2, 3, 2][beat % 4]
        : mode === "mix" && i === 0 && age > 1.6
          ? 1
          : 0;
      const w = staff.width / 4,
        h = staff.height / 3;
      const sway = party
        ? Math.sin(age * Math.PI * 2) * 4 * intensity
        : Math.sin(time * (i + 2)) * 3;
      const px =
        [265, 385, 165][i] +
        sway +
        (i === 1 && !party ? 20 * Math.sin(time / 3) : 0);
      g.drawImage(staff, pose * w, i * h, w, h, px - 24, 160, 48, 49);
    }
    counter();
    const raisingGlasses = party && age >= 1.2;
    if (party && !raisingGlasses) {
      const drinks = celebrated ? [208, 269, 386, 465] : [208, 269];
      for (const [i, px] of drinks.entries()) {
        const y = Math.round(206 - 12 * ((px - 312) / 227) ** 2);
        rect(px - 5, y - 14, 10, 14, "#fff3d4");
        rect(px - 4, y - 11, 8, 10, i % 2 ? "#ea5343" : "#f6a631");
        rect(px - 2, y - 10, 1, 7, "#fff0b2");
        rect(px + 2, y - 17, 1, 10, "#933043");
        rect(px - 6, y - 16, 5, 5, "#ffbd38");
      }
    } else if (!party && mode !== "toast" && (served || (mode === "mix" && age > 1.6))) {
      const progress = served ? 1 : Math.min(1, age - 1.6);
      const offset = 8 + 14 * progress;
      const middle = (dasha + host) / 2;
      if (mode !== "sip") {
        drawNegroni(middle - offset);
        drawNegroni(middle + offset);
      }
    }
    const seated =
      mode === "bell" ||
      mode === "seated" ||
      mode === "pause" ||
      mode === "mix" ||
      mode === "sip" ||
      mode === "toast" ||
      party ||
      (mode === "talk" && sitting);
    const seats = [123, 229, 306, 409, 488];
    for (const px of seats) stool(px, 249, px !== dasha && px !== 123);
    for (let i = 0; i < 4; i++) {
      if (!i && !seated && mode !== "sit") continue;
      const px = [229, 306, 409, 488][i];
      const arrivalTime = age - approachStart - (i === 3 ? 0.8 : 0);
      const approaching = i > 1 && party && !celebrated;
      if (i > 1 && !celebrated && (!approaching || arrivalTime < 0)) continue;
      if (approaching && arrivalTime < approachDuration) {
        const progress = arrivalTime / approachDuration;
        const offset = (1 - progress) * (i === 2 ? 251 : 229);
        const w = friends.width / 4,
          h = friends.height / 2;
        const frame = [1, 2, 3, 1, 0, 1][Math.floor(arrivalTime * 9) % 6];
        g.save();
        g.translate(px + offset, 291);
        if (i === 2) g.scale(-1, 1);
        g.drawImage(friends, frame * w, (i - 2) * h, w, h, -55, -110, 110, 110);
        g.restore();
        continue;
      }
      const raised = party ? raisingGlasses : i > 1 && (time + i * 3) % 8 < 1.4;
      const drop = !i && mode === "sit" ? Math.max(0, 1 - age / 0.7) * 14
        : approaching ? Math.max(0, 1 - (arrivalTime - approachDuration) / 0.4) * 14 : 0;
      const nod = party
        ? Math.sin((age * Math.PI * 103) / 60) * 0.09 * intensity
        : Math.sin(time * 2 + i) * 0.025;
      g.save();
      g.translate(px, 249 - drop);
      if (i === 1 || i === 2) g.scale(-1, 1);
      const holding = i < 2 && (mode === "toast" || mode === "sip");
      if (holding || i === 1) {
        const lift = Math.min(1, age / 0.55, (1.8 - age) / 0.55);
        const step = Math.round(lift * (mode === "toast" ? 5 : 3));
        const frame = mode === "sip" && step > 0 ? step + 5 : step;
        if (i === 1) {
          const pose = !holding ? (raised ? 3 : 0) : frame + 1;
          const sx = pose % 4 * 240;
          const sy = Math.floor(pose / 4) * 240;
          if (party) {
            drawNoddingPose(g, sergey, sx, sy, 240, 240, nod);
          } else {
            g.drawImage(sergey, sx, sy, 240, 240, -57, -67, 114, 115);
          }
        } else {
          g.drawImage(toastFrames, frame * 240, 0, 240, 240, -57, -67, 114, 115);
        }
      } else {
        drawSeatedGuest(g, guests, i, raised, nod);
      }
      g.restore();
    }
    if (!seated && mode !== "sit") {
      const frame = mode === "walk" && keys.size
        ? [1, 2, 3, 4, 5, 6, 7, 4][Math.floor(steps / 10) % 8]
        : 0;
      g.save();
      g.translate(x, 297);
      g.scale(face, 1);
      g.drawImage(
        hero,
        (frame % 4) * 222 + 45,
        Math.floor(frame / 4) * 222 + 5,
        134,
        206,
        -35,
        -108,
        70,
        108,
      );
      g.restore();
    }
    if (party) {
      g.save();
      g.globalAlpha = intensity;
      g.globalCompositeOperation = "lighter";
      for (const origin of [118, 359, 510]) {
        for (let i = 0; i < 95; i++) {
          const t = (age * 1.2 + i * 0.137) % 1;
          const dx = Math.sin(i * 37) * t * 20;
          const y = 203 - t * (120 + (i % 53)) + t * t * 92;
          rect(origin + dx, y, 1 + (i % 2), 2, i % 3 ? "#ffb52c" : "#fff7c2");
        }
        rect(
          origin - 24,
          207,
          48,
          4,
          "rgba(252,158,24," + (0.3 + 0.16 * Math.sin(age * 15)) + ")",
        );
      }
      g.restore();
    }
  }
  function tick(now: number) {
    if (!room.open) return;
    const dt = Math.max(0, Math.min(0.06, (now - previous) / 1000));
    previous = now;
    time += dt;
    age = mode === "party" ? (now - partyStart) / 1000 : age + dt;
    if (mode === "talk" && age >= Math.max(3.2, 1.2 + caption.textContent.length / 14)) {
      caption.click();
    }
    if (mode === "walk") {
      const dir = Number(keys.has("right")) - Number(keys.has("left"));
      if (dir) face = dir;
      x = Math.max(55, Math.min(showCompleted ? 575 : dasha, x + dt * dir * 108));
      steps += dt * Math.abs(dir) * 108;
      if (!showCompleted && x >= dasha) {
        speak(greeting, () => change("sit"));
      } else if (showCompleted) {
        const near = Math.abs(x - dasha) < 35;
        const sit = actions.querySelector(".sit-down");
        if (near && !sit) {
          const button = document.createElement("button");
          button.className = "sit-down";
          button.textContent = "Сесть рядом";
          button.onclick = () => {
            x = dasha;
            change("sit");
          };
          actions.insertBefore(button, actions.lastElementChild);
        } else if (!near) sit?.remove();
      }
    } else if (mode === "sit" && age >= 0.7) {
      sitting = true;
      if (showCompleted) menu();
      else speak(atCounter, menu);
    } else if (mode === "mix" && age > 2.6) {
      served = true;
      playSound("glass", 0.45);
      change("toast");
    } else if (mode === "toast") {
      if (age >= 0.55 && age - dt < 0.55) playSound("glass", 0.9);
      if (age >= 1.8) change("sip");
    } else if (mode === "sip" && age >= 1.8) {
      const finishDrink = () => {
        served = false;
        negroniOrders++;
        menu();
      };
      const lines = negroni[negroniOrders];
      if (lines) speak(lines, finishDrink);
      else finishDrink();
    } else if (mode === "pause" && age >= 3.6) {
      exit.disabled = false;
      speak(invitation, () => {
        met = introductionsCompleted = true;
        unlock();
        menu();
      });
    } else if (mode === "bell" && age >= 1.25) {
      change("party");
      partyStart = now;
      vasoParty(true);
    } else if (mode === "party" && age >= partyLength && !vasoPartyPlaying()) {
      showCompleted = true;
      exit.disabled = false;
      exit.hidden = false;
      vasoParty(false);
      if (celebrated) menu();
      else {
        celebrated = true;
        introduce();
      }
    }
    const wide = mode === "party";
    const groupView = mode === "pause" || (mode === "seated" && celebrated);
    const focus = mode === "bell" ? 311 : mode === "talk" ? speaker : mode === "walk" ? x : groupView ? 356 : (celebrated && !met) ? 448 : 268;
    const scale = Math.min(canvas.width / 620, canvas.height / 310);
    const portrait = canvas.width < canvas.height;
    const desired = wide ? 1 : mode === "bell" ? (portrait ? 2.45 : 1.4) : portrait ? (groupView ? 1.72 : 2.45) : 1.07;
    zoom += (desired - zoom) * Math.min(1, dt * 4);
    const half = canvas.width / (2 * scale * zoom);
    center +=
      ((wide ? 310 : Math.max(half, Math.min(620 - half, focus))) - center) *
      Math.min(1, dt * 5);
    draw(dt);
    if (mode === "pause") {
      room.classList.toggle("interlude", age >= 1.5 && age < 3.3);
      room.style.setProperty("--shade", String(Math.max(0, Math.min(1, (age - 1) * 2, (3.6 - age) * 3))));
    } else {
      room.classList.remove("interlude");
      room.style.removeProperty("--shade");
    }
    if (mode === "talk") {
      const transform = g.getTransform();
      const ratio = room.clientWidth / canvas.width;
      const head = sitting || speaker !== dasha ? 182 : 189;
      const anchor = (transform.e + speaker * transform.a) * ratio;
      const margin = caption.offsetWidth / 2 + 8;
      const left = Math.max(margin, Math.min(room.clientWidth - margin, anchor));
      caption.style.left = left + "px";
      caption.style.top = ((transform.f + head * transform.d) * ratio - 12) + "px";
      caption.style.setProperty("--tail", (anchor - left) + "px");
    }
    requestAnimationFrame(tick);
  }
  function enter() {
    x = 90;
    face = 1;
    negroniOrders = 0;
    sitting = served = met = celebrated = offerRead = false;
    center = 150;
    zoom = 1;
    exit.hidden = exit.disabled = !showCompleted;
    time = steps = 0;
    canvas.width = Math.min(1600, innerWidth);
    canvas.height = Math.round((canvas.width * innerHeight) / innerWidth);
    previous = performance.now();
    if (showCompleted) {
      met = introductionsCompleted;
      celebrated = offerRead = true;
    }
    walk();
    requestAnimationFrame(tick);
  }
  function reset() {
    showCompleted = introductionsCompleted = false;
  }
  return { load, enter, reset };
}
