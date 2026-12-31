const lines = {
  arrival: "Я вообще не ожидала, что Пекин настолько крутой",
  towers: "Вот это масштаб…",
  walk: "Кажется, нескольких дней здесь явно недостаточно",
  car: "Так, кажется, мне нравится этот город всё больше",
  boutique: "Я в этом году столько денег потратила на путешествия…",
  farewell: "Всего несколько дней, а сколько впечатлений",
};

const choices = [
  ["Побаловать себя", "Ну не зря же я приехала в Пекин"],
  ["Оставить деньги на следующее путешествие", "Впечатления всё-таки важнее"],
];

export const beijingSpeed = 13.5;

export class BeijingWalk {
  private shown = new Set<keyof typeof lines>();
  private remaining = 0;
  private gap = 0;
  private response = "";

  private readonly button = document.querySelector<HTMLButtonElement>("#boutique")!;
  private readonly dialog = document.querySelector<HTMLDialogElement>("#window-display")!;
  phrase = "";

  constructor(release: () => void) {
    this.dialog.querySelector("p")!.textContent = lines.boutique;
    this.dialog.querySelectorAll("button").forEach((button, i) => {
      const [label, answer] = choices[i];
      button.textContent = label;
      button.onclick = () => {
        this.response = answer;
        this.dialog.close();
      };
    });
    this.button.onclick = () => {
      if (this.button.hidden || this.dialog.open) return;
      release();
      this.button.hidden = true;
      this.shown.add("boutique");
      if (this.phrase === lines.boutique) {
        this.phrase = "";
        this.remaining = 0;
      }
      this.dialog.showModal();
    };
  }

  get open() {
    return this.dialog.open;
  }

  get ready() {
    return this.shown.has("farewell") && !this.phrase && !this.response && !this.open;
  }

  reset() {
    this.dialog.close();
    this.button.hidden = true;
    this.shown.clear();
    this.remaining = this.gap = 0;
    this.phrase = this.response = "";
  }

  skip() {
    this.remaining = 0;
  }

  update(dt: number, x: number, end: number, distance: number, passingCar: number | undefined) {
    const near = x > 850 && Math.abs(distance) < 125;
    this.button.hidden = !near || this.open;
    if (this.open) return;
    if (this.response) {
      this.say(this.response);
      this.response = "";
      return;
    }

    this.remaining = Math.max(0, this.remaining - dt);
    if (this.remaining > 0) return;
    this.phrase = "";
    this.gap = Math.max(0, this.gap - dt);
    if (this.gap > 0) return;

    const triggers: [keyof typeof lines, boolean][] = [
      ["arrival", true],
      ["towers", x >= 485],
      ["walk", x >= 625],
      ["car", x >= 730 && x < 930 && passingCar !== undefined && Math.abs(passingCar - x) < 40],
      ["boutique", near],
      ["farewell", x >= end - 38],
    ];
    const trigger = triggers.find(([key, reached]) => reached && !this.shown.has(key));
    if (trigger) {
      const key = trigger[0];
      this.shown.add(key);
      this.say(lines[key]);
    }
  }

  private say(text: string) {
    this.phrase = text;
    this.remaining = 4;
    this.gap = 2;
  }
}
