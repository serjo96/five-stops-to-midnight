export const welcome = [
  "Гид: Добро пожаловать в Пхеньян! Сегодня я познакомлю вас с нашим городом, его историей и архитектурой.",
  "Даша: Отлично! У меня уже есть несколько вопросов.",
];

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
  "Даша: Вот это уже интересно.",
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
const smokingSpot = ashBinX + 27;
const smokingDuration = 3.6;

export class SmokeWalk {
  private phase: "crowd" | "approach" | "out" | "smoke" | "back" | "return" = "crowd";
  private start = 0;
  private home = 0;
  private direction = 1;
  private destination = smokingSpot;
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
    this.destination = Math.abs(heroX - smokingSpot) < 40 ? ashBinX - 27 : smokingSpot;
    this.direction = heroX < this.destination ? 1 : -1;
    this.phase = "approach";
  }

  update(dt: number, heroX: number): number {
    const previous = this.x;
    if (this.phase === "crowd") {
      if (!this.reduced) this.tourTime += dt;
      this.x = 610 + groupPosition(this.tourTime);
    } else if (this.phase === "approach") {
      const target = this.start - this.direction * 52;
      this.x = approach(this.x, target, 195 * dt);
      if (this.x === target) this.phase = "out";
    } else if (this.phase === "out" || this.phase === "back") {
      const going = this.phase === "out";
      const target = going ? this.destination : this.start;
      heroX = approach(heroX, target, 145 * dt);
      this.x = heroX - this.direction * 52;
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
    if (this.moving) this.face = Math.sign(this.x - previous);
    this.distance += Math.abs(this.x - previous);
    return heroX;
  }
}

function approach(x: number, target: number, step: number) {
  return Math.abs(target - x) <= step ? target : x + Math.sign(target - x) * step;
}
