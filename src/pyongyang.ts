export const welcome = [
  "Гид: Добро пожаловать в Пхеньян! Сегодня я познакомлю вас с нашим городом, его историей и архитектурой.",
  "Даша: Отлично! У меня уже есть несколько вопросов.",
];

export const greetingStop = 620;
export const localGreeting = [
  "Местный житель: Здравствуйте! Вы… откуда?",
  "Даша: Из России. А вы говорите по-русски?",
  "Местный житель: Немного. Из России? Вот это здорово!",
  "Местный житель: Мы вас очень любим! Вы же наши братья!",
  "Даша: Спасибо! А я всё думала, как бы с вами разговориться.",
  "Местный житель: А я с вами! Вот и поговорили.",
  "Даша (про себя): Никогда бы не подумала… Я уже и забыла, каково это, когда тебе рады, потому что ты из России.",
];

export class LocalGreeting {
  private phase: "waiting" | "approaching" | "talking" | "leaving" | "done" = "waiting";
  private readonly meetingX = greetingStop - 68;
  x = 410;


  get active() {
    return this.phase === "approaching" || this.phase === "talking";
  }

  get visible() {
    return this.phase !== "done";
  }

  get direction() {
    return this.phase === "leaving" ? -1 : 1;
  }

  get walking() {
    return this.phase === "approaching" || this.phase === "leaving";
  }

  begin() {
    if (this.phase !== "waiting") return false;
    this.phase = "approaching";
    return true;
  }

  update(dt: number) {
    if (this.phase === "approaching") {
      this.x = approach(this.x, this.meetingX, 112 * dt);
      if (this.x === this.meetingX) {
        this.phase = "talking";
        return true;
      }
    } else if (this.phase === "leaving") {
      this.x -= 92 * dt;
      if (this.x < -30) this.phase = "done";
    }
    return false;
  }

  leave() {
    this.phase = "leaving";
  }
}

export const farewell = [
  "Гид: На этом наша экскурсия подходит к концу. Надеюсь, вам было интересно познакомиться с нашим городом.",
  "Гид: Ну что, какие у вас впечатления от нашей страны?",
  "Даша: Знаете, меня больше всего удивило, насколько здесь спокойно. Чисто, тихо, никакого визуального шума. Какой-то блаженный дзен.",
];

export const returnQuestion = "Гид: Хотели бы приехать к нам ещё раз?";
export function returnAnswer(picked: boolean) {
  return picked
    ? "Даша: Возможно. Я тут даже присмотрела себе одну вакансию."
    : "Даша: Возможно. Здесь ещё многое хочется понять.";
}

export const smokeBreak = [
  "Даша: Можно я ненадолго отойду покурить?",
  "Гид: Конечно, я подожду вас здесь.",
];
export const secondGuideThought = "Даша (про себя): Какой-то странный тип. Может, за мной всё-таки следят? Да не, кажется.";
export const phoneLines = [
  "Даша: Интересно, как здесь вообще люди знакомятся?",
  "Гид: У нас есть собственные приложения. В том числе для знакомств.",
  "Даша: Может, и мне попробовать?",
  "Даша (про себя): Конечно же, в рамках журналистского расследования.",
];
export const kitchenLines = [
  "Даша: А корейцы, которые возвращаются из других стран, рассказывают друзьям о том, что там видели?",
  "Гид: Конечно, люди делятся своими впечатлениями.",
  "Даша (про себя): Интересно было бы послушать местные разговоры на кухне.",
];

const instructions = "Гид: После этого великий руководитель дал ряд ценных указаний.";
const reactions = [
  [],
  ["Даша (про себя): Опять ценные указания."],
  ["Даша (про себя): Удивительная компетентность во всех областях. Такая религия без религии."],
];

export function visitStop(index: number, visited: Set<number>) {
  const stop = stops[index];
  if (!stop.instructions || visited.has(index)) return stop.lines;
  const reaction = reactions[visited.size];
  visited.add(index);
  return [...stop.lines, instructions, ...reaction];
}

export const stops = [
  {
    name: "Городской транспорт",
    near: 365,
    lines: [
      "Даша: А что за провода тянутся вдоль набережной?",
      "Гид: По ним троллейбусы получают электричество. Они ходят по Пхеньяну с 1962 года.",
      "Даша: Значит, если смотреть вверх, можно угадать, куда он свернёт?",
      "Гид: До первой развилки, пожалуй.",
    ],
  },
  {
    name: "Отель Рюгён",
    instructions: true,
    near: 515,
    lines: [
      "Даша: А что это за огромная пирамида?",
      "Гид: Это отель Рюгён. Его начали строить в 1987 году. Сейчас это одно из самых узнаваемых зданий столицы.",
      "Даша: А в нём можно остановиться?",
      "Гид: Пока он не принимает гостей.",
    ],
  },
  {
    name: "Река Тэдонган",
    instructions: true,
    near: 680,
    lines: [
      "Даша: Как красиво отражаются огни! А эти здания на том берегу давно здесь стоят?",
      "Гид: После Корейской войны Пхеньян пришлось почти полностью отстроить заново. Тогда и сложился современный облик города.",
      "Даша: А я всё пытаюсь понять, где кончается город и начинается отражение.",
    ],
  },
  {
    name: "Башня идей чучхе",
    instructions: true,
    near: 920,
    lines: [
      "Даша: В воде будто второй факел горит. А что означает тот, на башне?",
      "Гид: Это башня идей чучхе. В нашей стране факел символизирует свет этих идей.",
      "Даша: А у подножия кто?",
      "Гид: Рабочий, крестьянин и интеллигент. У них в руках молот, серп и кисть.",
    ],
  },
  {
    name: "Прогулка по набережной",
    near: 1030,
    lines: [
      "Даша: А можно здесь самостоятельно прогуляться и пообщаться с местными?",
      "Гид: Для иностранных гостей предусмотрены организованные экскурсии. Сегодня мы будем придерживаться нашего маршрута.",
      "Даша: Понятно. Тогда вопросов у меня будет ещё много.",
    ],
  },
];

export function groupPosition(time: number) {
  const cycle = time % 38;
  const progress = Math.min(
    1,
    Math.max(0, (cycle - 4) / 13),
    Math.max(0, (36 - cycle) / 13),
  );
  return 185 * progress * progress * (3 - 2 * progress);
}

export const ashBinX = 852;
const smokingSpot = ashBinX + 46;
const smokingDuration = 4.8;

export class SmokeWalk {
  private phase: "crowd" | "approach" | "out" | "smoke" | "back" | "return" = "crowd";
  private start = 0;
  private home = 0;
  private direction = 1;
  private destination = smokingSpot;
  private gap = 90;
  private reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  tourTime = 0;
  x = 610;
  face = 1;
  distance = 0;
  moving = false;
  smokingTime = 0;

  get active() {
    return this.phase !== "crowd";
  }

  get guideX() {
    return this.active ? this.start + 62 : undefined;
  }

  begin(heroX: number) {
    if (this.active) return;
    this.start = heroX;
    this.home = this.x;
    this.destination = Math.abs(heroX - smokingSpot) < 40 ? ashBinX - 65 : smokingSpot;
    this.direction = heroX < this.destination ? 1 : -1;
    this.gap = this.direction > 0 || this.destination < ashBinX ? 144 : 90;
    this.phase = "approach";
  }

  private followPosition(heroX: number) {
    const progress = Math.abs(heroX - this.start) / Math.abs(this.destination - this.start);
    const gap = 48 + (this.gap - 48) * Math.min(1, progress * 2);
    return Math.max(22, Math.min(1198, heroX - this.direction * gap));
  }

  update(dt: number, heroX: number, crowdPaused = false): number {
    const previous = this.x;
    if (this.phase === "crowd") {
      if (!this.reduced && !crowdPaused) this.tourTime += dt;
      this.x = 610 + groupPosition(this.tourTime);
    } else if (this.phase === "approach") {
      const target = this.followPosition(this.start);
      this.x = approach(this.x, target, 195 * dt);
      if (this.x === target) this.phase = "out";
    } else if (this.phase === "out" || this.phase === "back") {
      const going = this.phase === "out";
      const target = going ? this.destination : this.start;
      heroX = approach(heroX, target, 145 * dt);
      this.x = this.followPosition(heroX);
      if (heroX === target) this.phase = going ? "smoke" : "return";
    } else if (this.phase === "smoke") {
      this.smokingTime += dt;
      if (this.smokingTime >= smokingDuration) {
        this.smokingTime = 0;
        this.phase = "back";
      }
    } else {
      this.x = approach(this.x, this.home, 195 * dt);
      if (this.x === this.home) this.phase = "crowd";
    }
    this.moving = this.x !== previous;
    if (this.phase === "smoke") this.face = this.direction;
    else if (this.moving) this.face = Math.sign(this.x - previous);
    this.distance += Math.abs(this.x - previous);
    return heroX;
  }
}

function approach(x: number, target: number, step: number) {
  return Math.abs(target - x) <= step ? target : x + Math.sign(target - x) * step;
}
