import { playMagazine, stopMagazine } from "./wheel-sound";
import "./korea.css";

export const magazine = {
  name: "Журнал «Корея»",
  x: 755,
  reach: 105,
  pickup: "О, журнал „Корея“! Кажется, я нашла себе новое место работы",
  finish: "На два-три месяца я бы согласилась. Осталось найти себе компанию",
};

const cover = {
  title: "КОРЕЯ",
  issue: "Специальный выпуск · 2026",
  headline: "Новые горизонты корейской журналистики",
};

const articles = [
  ["Ценные указания", "После очередных ценных указаний работа редакции вышла на принципиально новый уровень."],
  ["Международное сотрудничество", "Редакция рассматривает возможность привлечения иностранных специалистов."],
];

const vacancy = {
  title: "Редакция ищет корреспондента",
  details: [
    "Место работы: Пхеньян.",
    "Срок контракта: 2–3 месяца.",
    "Любознательность приветствуется.",
    "Опыт написания текстов будет преимуществом.",
    "Возможность приехать со своим коллегой обсуждается.",
  ],
};

export function createMagazine(speak: (lines: string[], done?: () => void) => void) {
  const dialog = document.querySelector<HTMLDialogElement>("#korea")!;
  dialog.innerHTML = `
    <div class="issue">
      <div class="cover">
        <div>${cover.issue}</div>
        <h2>${cover.title}</h2>
        <div class="print"></div>
        <strong>${cover.headline}</strong>
      </div>
      <div class="spread" hidden>
        <section>
          <div class="print"></div>
          ${articles.map(([title, body]) => `<h3>${title}</h3><p>${body}</p>`).join("")}
        </section>
        <section>
          <h3>${vacancy.title}</h3>
          <ul>${vacancy.details.map(item => `<li>${item}</li>`).join("")}</ul>
          <small>Вымышленный выпуск · Игровая пасхалка</small>
        </section>
      </div>
    </div>
    <div class="controls">
      <button autofocus>Листать</button>
      <button>Закрыть</button>
    </div>`;
  const front = dialog.querySelector<HTMLElement>(".cover")!;
  const spread = dialog.querySelector<HTMLElement>(".spread")!;
  const [turn, close] = dialog.querySelectorAll("button");
  let picked = false;
  function page(open: boolean) {
    front.hidden = open;
    spread.hidden = !open;
    turn.textContent = open ? "К обложке" : "Листать";
    dialog.scrollTop = 0;
  }
  turn.onclick = () => page(spread.hidden);
  close.onclick = () => dialog.close();
  dialog.onclose = () => {
    if (!picked || dialog.open) return;
    stopMagazine();
    speak([magazine.finish]);
  };
  return {
    get picked() { return picked; },
    get open() { return dialog.open; },
    pickup(button: HTMLButtonElement, heroX: number) {
      if (picked) return;
      picked = true;
      playMagazine();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const copy = button.cloneNode(true) as HTMLButtonElement;
        copy.disabled = true;
        copy.setAttribute("aria-hidden", "true");
        document.body.append(copy);
        const dx = heroX - button.getBoundingClientRect().left - button.offsetWidth / 2;
        const lift = copy.animate([
          { translate: "0 0", opacity: 1 },
          { translate: `${dx}px -12vh`, opacity: 0, scale: 0.6 },
        ], { duration: 360, easing: "ease-out" });
        lift.onfinish = () => copy.remove();
      }
      speak([magazine.pickup], () => {
        page(false);
        dialog.showModal();
      });
    },
    reset() {
      picked = false;
      dialog.close();
      stopMagazine();
    },
  };
}
