import { playSound, vasoParty } from "./wheel-sound";

const dasha = 229, host = 306, guest = 488;
const dialogue = [
  { speaker: host, text: "— Hola, hola, señorita! Добро пожаловать в чудесный Бангкок!" },
  { speaker: dasha, text: "— А я думала, мы начнём с тайской кухни. И вот я уже в Испании!" },
  { speaker: host, text: "— Это аперитив перед местной богемной жизнью. Мне кажется, вам чуточку не хватает богемы." },
  { speaker: dasha, text: "— Тогда начнём с аперитива. Что посоветуете?" },
];
const introductions = [
  { speaker: host, text: "— Привет! Я тут с Дашей. Присоединяйтесь к нам!" },
  { speaker: guest, text: "— Servus! Мы из Австрии. А вы откуда?" },
  { speaker: host, text: "— Мы из Москвы. Я знаю тут один джаз-бар. Пойдёмте в Firefly?" },
];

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
  ];
  const [background, guests, staff, hero, friends] = art;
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
    celebrated = false,
    met = false;
  let previous = 0,
    sitting = false;
  const partyLength = 19;
  let partyStart = 0;
  const approachDuration = 2.4;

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
  function speak(lines: typeof dialogue, done: () => void, i = 0) {
    change("talk");
    speaker = lines[i].speaker;
    show(lines[i].text);
    caption.setAttribute("role", "button");
    caption.tabIndex = 0;
    caption.onclick = () => i + 1 < lines.length ? speak(lines, done, i + 1) : done();
    caption.onkeydown = event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        caption.click();
      }
    };
    caption.focus();
  }
  function menu() {
    sitting = true;
    change("seated");
    const options: [string, () => void][] = [
      [
        "Поговорить",
        () =>
          speak(
            [
              { speaker: host, text: "— Ну как тебе здесь?" },
              { speaker: dasha, text: "— Пока что у Москвы серьёзный конкурент." },
            ],
            menu,
          ),
      ],
    ];
    if (!served) options.push(["Заказать коктейль", () => change("mix")]);
    options.push([
      celebrated ? "Повторить Chihuahua" : "Заказать Chihuahua",
      () => {
        change("party");
        exit.disabled = true;
        partyStart = performance.now();
        vasoParty(true);
      },
    ]);
    if (met) options.push(["Продолжить вечер в Firefly", () => leave(true)]);
    show("", ...options);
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
  exit.onclick = () => leave(false);
  room.oncancel = (e) => {
    e.preventDefault();
    if (!exit.disabled) leave(false);
  };
  room.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.code === "KeyD") keys.add("right");
    if (e.key === "ArrowLeft" || e.code === "KeyA") keys.add("left");
    if (mode !== "walk" && e.code === "KeyE" && !e.repeat)
      (mode === "talk" ? caption : actions.querySelector("button"))?.click();
  };
  room.onkeyup = (e) => {
    if (e.key === "ArrowRight" || e.code === "KeyD") keys.delete("right");
    if (e.key === "ArrowLeft" || e.code === "KeyA") keys.delete("left");
  };
  window.addEventListener("blur", () => keys.clear());

  function rect(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function stool(x: number, y: number) {
    g.save();
    g.translate(x, y);
    g.scale(1.32, 1.36);
    x = y = 0;
    for (const k of [-1, 1]) {
      rect(x + k * 13 - 2, y, 4, 34, "#422526");
      rect(x + k * 13 - 1, y, 2, 33, "#b7763e");
    }
    rect(x - 14, y + 21, 28, 3, "#63352a");
    rect(x - 17, y - 4, 34, 7, "#28191c");
    rect(x - 16, y - 4, 32, 2, "#655046");
    g.restore();
  }
  function back(x: number, y: number) {
    g.save();
    g.translate(x, y);
    g.scale(1.32, 1.36);
    x = y = 0;
    rect(x - 16, y - 15, 32, 17, "#542d20");
    rect(x - 14, y - 13, 28, 13, "#b47844");
    for (let i = 0; i < 12; i += 2)
      for (let j = 0; j < 26; j += 3)
        rect(x - 13 + j, y - 12 + i, 2, 1, "#643b28");
    rect(x - 16, y - 16, 32, 3, "#3b2220");
    rect(x - 15, y - 16, 30, 1, "#e6aa66");
    g.restore();
  }
  function counter() {
    for (let i = 0; i < 454; i++) {
      const y = Math.round(205 - 12 * ((i - 227) / 227) ** 2);
      const x = i + 85;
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
    rect(300, 207, 21, 3, "#482424");
    rect(303, 200, 15, 8, "#d18829");
    rect(305, 197, 11, 5, "#ffcb56");
    rect(309, 193, 3, 5, "#f9a52d");
    rect(305, 201, 2, 5, "#fff2a2");
    rect(302, 206, 17, 1, "#fff496");
  }
  function draw(delta: number) {
    const width = canvas.width,
      height = canvas.height;
    const scale = Math.min(width / 620, height / 310);
    const party = mode === "party";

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

    if (!party && Math.floor(time / 7) !== Math.floor((time - delta) / 7))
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
        ? Math.sin(age * Math.PI * 2) * 4
        : Math.sin(time * (i + 2)) * 3;
      const px =
        [265, 385, 165][i] +
        sway +
        (i === 1 && !party ? 20 * Math.sin(time / 3) : 0);
      g.drawImage(staff, pose * w, i * h, w, h, px - 24, 160, 48, 49);
    }
    counter();
    if (served || (mode === "mix" && age > 1.6)) {
      const px = 278 - Math.min(1, age - 1.6) * 9;
      const drink = served ? 269 : px;
      rect(drink - 4, 194, 9, 14, "#fef6d3");
      rect(drink - 3, 197, 7, 10, "#e84241");
      rect(drink + 2, 191, 1, 8, "#762035");
      rect(drink - 5, 192, 5, 5, "#ffae32");
    }
    const seated =
      mode === "seated" ||
      mode === "mix" ||
      mode === "approach" ||
      party ||
      (mode === "talk" && sitting);
    const seats = [123, 229, 306, 409, 488];
    for (const px of seats) stool(px, 249);
    for (let i = 0; i < 4; i++) {
      if (!i && !seated && mode !== "sit") continue;
      const px = [229, 306, 409, 488][i];
      if (i > 1 && !celebrated && mode !== "approach") continue;
      if (i > 1 && mode === "approach" && age < approachDuration) {
        const progress = age / approachDuration;
        const offset = (1 - progress) * (i === 2 ? 251 : 229);
        const w = friends.width / 4,
          h = friends.height / 2;
        const frame = [1, 2, 3, 1, 0, 1][Math.floor(age * 9) % 6];
        g.save();
        g.translate(px + offset, 291);
        if (i === 2) g.scale(-1, 1);
        g.drawImage(friends, frame * w, (i - 2) * h, w, h, -55, -110, 110, 110);
        g.restore();
        continue;
      }
      const raised = !party && i > 1 && (time + i * 3) % 8 < 1.4;
      const w = guests.width / 4,
        h = guests.height / 2;
      const drop = !i && mode === "sit" ? Math.max(0, 1 - age / 0.7) * 14
        : i > 1 && mode === "approach" ? Math.max(0, 1 - (age - approachDuration) / 0.4) * 14 : 0;
      const nod = party
        ? Math.sin((age * Math.PI * 103) / 60) * 0.09
        : Math.sin(time * 2 + i) * 0.025;
      g.save();
      g.translate(px, 249 - drop);
      if (i === 1 || i === 2) g.scale(-1, 1);
      const sy = raised ? h : 0;
      // Keep the sprite continuous. The head sways, tapering to zero at the neck.
      const rows = 115;
      const head = 35;
      for (let row = 0; row < head; row++) {
        const shift = Math.round(nod * (head - row));
        g.drawImage(guests, i * w, sy + row * h / rows, w, h / rows,
          -57 + shift, row - 67, 114, 1);
      }
      g.drawImage(guests, i * w, sy + head * h / rows, w, h * (rows - head) / rows,
        -57, head - 67, 114, rows - head);
      g.restore();
    }
    for (const px of seats) back(px, 249);
    if (seated) {
      for (const px of [229, 306, ...(celebrated || mode === "approach" && age >= approachDuration ? [409, 488] : [])]) {
        rect(px - 20, 290, 40, 3, "#482820");
        rect(px - 20, 290, 40, 1, "#bc8054");
      }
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
      g.globalCompositeOperation = "source-over";
    }
  }
  function tick(now: number) {
    if (!room.open) return;
    const dt = Math.max(0, Math.min(0.06, (now - previous) / 1000));
    previous = now;
    time += dt;
    age = mode === "party" ? (now - partyStart) / 1000 : age + dt;
    if (mode === "talk" && !sitting && age >= 4.8) caption.click();
    if (mode === "walk") {
      const dir = Number(keys.has("right")) - Number(keys.has("left"));
      if (dir) face = dir;
      x = Math.max(55, Math.min(229, x + dt * dir * 108));
      steps += dt * Math.abs(dir) * 108;
      if (x >= 229) {
        speak(dialogue, () => change("sit"));
      }
    } else if (mode === "sit" && age >= 0.7) {
      menu();
    } else if (mode === "mix" && age > 2.6) {
      served = true;
      playSound("glass", 0.45);
      menu();
    } else if (mode === "party" && age > partyLength) {
      exit.disabled = false;
      vasoParty(false);
      if (celebrated) menu();
      else change("approach");
    } else if (mode === "approach" && age >= approachDuration + 0.4) {
      celebrated = true;
      speak(introductions, () => {
        met = true;
        unlock();
        menu();
      });
    }
    const wide = mode === "party";
    const focus = mode === "talk" ? speaker : mode === "walk" ? x : (mode === "approach" || celebrated && !met) ? 448 : 268;
    const scale = Math.min(canvas.width / 620, canvas.height / 310);
    const portrait = canvas.width < canvas.height;
    const desired = wide ? 1 : portrait ? 2.45 : 1.07;
    zoom += (desired - zoom) * Math.min(1, dt * 4);
    const half = canvas.width / (2 * scale * zoom);
    center +=
      ((wide ? 310 : Math.max(half, Math.min(620 - half, focus))) - center) *
      Math.min(1, dt * 5);
    draw(dt);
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
  function enter(rejoining: boolean) {
    x = 90;
    face = 1;
    sitting = served = met = celebrated = false;
    center = 150;
    zoom = 1;
    exit.disabled = false;
    time = steps = 0;
    canvas.width = Math.min(1600, innerWidth);
    canvas.height = Math.round((canvas.width * innerHeight) / innerWidth);
    previous = performance.now();
    if (rejoining) {
      x = 252;
      met = celebrated = true;
      center = 268;
      menu();
    } else {
      walk();
    }
    requestAnimationFrame(tick);
  }
  return { load, enter };
}
