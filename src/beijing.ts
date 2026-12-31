import { dresses, ownsOutfit, unlockOutfit } from "./wardrobe";

const lines = {
  impression: "Я вообще не ожидала, что Пекин настолько крутой",
  towers: "Вот это масштаб…",
  walk: "Кажется, нескольких дней здесь явно недостаточно",
  car: "Так, кажется, мне нравится этот город всё больше",
  boutique: "Ну, можно немножко пошопиться…",
  one: "Ну что ж, вот и мой маленький сувенир из Пекина!",
  all: "Кажется, я немного пошла на широкую ногу. Красиво жить не запретишь. Жизнь одна, как говорится!",
  repeat: "Ну, кажется, я скупила почти весь магазин",
  farewell: "Всего несколько дней, а сколько впечатлений",
};

export class BeijingWalk {
  private shown = new Set<keyof typeof lines>();
  private remaining = 0;
  private gap = 0;
  private response = "";

  private readonly button = document.querySelector<HTMLButtonElement>("#boutique")!;
  private readonly dialog = document.querySelector<HTMLDialogElement>("#window-display")!;
  phrase = "";
  purchased = false;
  near = false;

  constructor(release: () => void) {
    this.dialog.querySelector("p")!.textContent = lines.boutique;
    const buyOne = this.dialog.querySelector<HTMLButtonElement>("#buy-one")!;
    const buyAll = this.dialog.querySelector<HTMLButtonElement>("#buy-all")!;
    const list = this.dialog.querySelector(".dresses")!;
    let selected: typeof dresses[number] | undefined;
    const cards = dresses.map(dress => {
      const card = document.createElement("button");
      card.type = "button";
      const preview = document.createElement("span");
      const image = new Image();
      image.src = "./art/" + dress.image;
      image.alt = "";
      preview.append(image);
      card.append(preview, dress.name);
      card.onclick = () => {
        selected = dress;
        cards.forEach(item => item.setAttribute("aria-pressed", String(item === card)));
        buyOne.disabled = false;
      };
      list.append(card);
      return card;
    });
    const purchase = (items: typeof dresses) => {
      for (const item of items) unlockOutfit(item.id);
      this.purchased = true;
      this.response = items.length === 1 ? lines.one : lines.all;
      this.dialog.close();
    };
    buyOne.onclick = () => {
      if (selected) purchase([selected]);
    };
    buyAll.onclick = () => purchase(dresses.filter(dress => !ownsOutfit(dress.id)));
    this.dialog.querySelector<HTMLButtonElement>("#leave-shop")!.onclick = () => this.dialog.close();
    this.button.onclick = () => {
      if (!this.near || this.dialog.open) return;
      release();
      if (this.soldOut) {
        this.response = "";
        if (this.phrase === lines.repeat) this.skip();
        else this.say(lines.repeat);
        return;
      }
      this.button.hidden = true;
      this.shown.add("boutique");
      this.skip();
      this.response = "";
      selected = undefined;
      buyOne.disabled = true;
      cards.forEach((card, index) => {
        const owned = ownsOutfit(dresses[index].id);
        card.disabled = owned;
        card.setAttribute("aria-pressed", "false");
        card.dataset.owned = owned ? "Куплено" : "";
      });
      this.dialog.showModal();
    };
  }

  private get soldOut() {
    return dresses.every(dress => ownsOutfit(dress.id));
  }

  get viewingWindow() {
    return this.phrase === lines.repeat;
  }

  get open() {
    return this.dialog.open;
  }

  get ready() {
    return (this.purchased || this.shown.has("impression")) && !this.phrase && !this.response && !this.open;
  }

  reset() {
    this.dialog.close();
    this.button.hidden = true;
    this.shown.clear();
    this.purchased = false;
    this.near = false;
    this.remaining = this.gap = 0;
    this.phrase = this.response = "";
  }

  skip() {
    this.remaining = 0;
    this.phrase = "";
  }

  update(dt: number, x: number, end: number, distance: number, passingCar: number | undefined, windowX: number) {
    const near = x > 850 && Math.abs(distance) < 125;
    this.near = near;
    this.button.hidden = !near || this.open || this.soldOut;
    if (!this.button.hidden) {
      const margin = this.button.offsetWidth / 2 + 8;
      const center = Math.max(margin, Math.min(innerWidth - margin, windowX));
      this.button.style.left = center + "px";
    }
    if (this.open) return;
    if (this.response) {
      this.say(this.response);
      this.response = "";
      return;
    }

    this.remaining = Math.max(0, this.remaining - dt);
    if (this.remaining > 0) return;
    this.phrase = "";
    if (this.purchased) return;
    this.gap = Math.max(0, this.gap - dt);
    if (this.gap > 0) return;

    const triggers: [keyof typeof lines, boolean][] = [
      ["towers", x >= 485],
      ["walk", x >= 625],
      ["car", x >= 730 && x < 930 && passingCar !== undefined && Math.abs(passingCar - x) < 40],
      ["boutique", near && !this.soldOut],
      ["farewell", x >= end - 38],
      ["impression", x >= end],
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
    this.remaining = text === lines.all ? 6 : 4;
    this.gap = 2;
  }
}
