const question = "Найди мне самую крутую компанию для прогулки по Бангкоку. Хочу кого-нибудь, кто знает тут всё!";
const replies = [
  "Постой… Таких людей не существует.",
  "Подожди-ка секунду. Кажется, я нашёл одного кандидата для тебя.",
  "Я уже позвал его за тебя. Сегодня вечером встречаетесь в Firefly Jazz Bar!",
];

export function createArrival(speech: HTMLElement) {
  const line = speech.querySelector("span")!;
  const phone = document.querySelector<HTMLElement>("#phone")!;
  const prompt = phone.querySelector<HTMLElement>(".prompt")!;
  const answers = phone.querySelectorAll<HTMLElement>(".answer");
  const typing = phone.querySelector<HTMLElement>(".typing")!;
  let elapsed = 0;
  let active = false;
  let textLength = -1;

  function finish() {
    active = false;
    phone.hidden = true;
    speech.hidden = true;
    document.body.classList.remove("arrival");
  }
  phone.querySelector("button")!.onclick = finish;

  function start() {
    elapsed = 0;
    textLength = -1;
    active = true;
    document.body.classList.add("arrival");
    line.textContent = "Надо бы найти компанию на этот город…";
    speech.classList.add("intro");
    answers.forEach((answer, i) => {
      answer.textContent = replies[i];
      answer.hidden = true;
    });
  }

  function advance(dt: number) {
    if (!active) return;
    elapsed += dt;
    if (elapsed >= 21) return finish();
    const chatting = elapsed >= 3 && elapsed < 17.5;
    speech.hidden = chatting;
    phone.hidden = !chatting;
    if (elapsed >= 17.5) {
      line.textContent = "Ну тогда время идти в бар!";
      return;
    }
    if (!chatting) return;
    const letters = Math.min(question.length, Math.floor((elapsed - 3.5) * 38));
    if (letters !== textLength) {
      prompt.textContent = question.slice(0, Math.max(0, letters));
      textLength = letters;
    }
    answers.forEach((answer, i) => {
      answer.hidden = elapsed < [7.2, 9.7, 13.2][i];
    });
    typing.hidden = elapsed < 6.2 || elapsed >= 13.2;
  }
  function skipLine() {
    elapsed = elapsed < 3 ? 3 : 21;
    advance(0);
  }
  return { start, finish, advance, skipLine, get active() { return active; } };
}
