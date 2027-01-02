const question = "Найди мне самую крутую компанию для прогулки по Бангкоку. Хочу кого-нибудь, кто знает тут всё!";
const replies = [
  "Постой… Таких людей не существует.",
  "Подожди-ка секунду… Я нашёл тебе человека, который знает Бангкок.",
  "А он знает, где здесь местные Патрики?",
  "Он ответил, что для московской красотки уже всё организовано.",
  "Сегодня вечером встречаетесь в VASO Spanish Tapas Bar!",
];
const messageTimes = [7.2, 9.7, 13.2, 16, 19.5];
const chatEnd = 23;

export function createArrival(speech: HTMLElement) {
  const line = speech.querySelector("span")!;
  const translation = document.createElement("small");
  translation.className = "arrival-translation";
  translation.textContent = "«Идём в испанский тапас-бар!»";
  const phone = document.querySelector<HTMLElement>("#phone")!;
  const prompt = phone.querySelector<HTMLElement>(".prompt")!;
  const conversation = phone.querySelector<HTMLElement>(".conversation")!;
  const answers = phone.querySelectorAll<HTMLElement>(".answer");
  const typing = phone.querySelector<HTMLElement>(".typing")!;
  let elapsed = 0;
  let active = false;
  let textLength = -1;

  function finish() {
    translation.remove();
    active = false;
    phone.hidden = true;
    speech.hidden = true;
    document.body.classList.remove("arrival");
  }

  function start() {
    elapsed = 0;
    textLength = -1;
    active = true;
    document.body.classList.add("arrival");
    line.textContent = "Надо бы найти компанию на этот город…";
    speech.classList.add("intro");
    answers.forEach((answer, i) => {
      answer.textContent = (i === 2 ? "Даша" : "Ассистент") + " · " + replies[i];
      answer.hidden = true;
    });
  }

  function advance(dt: number) {
    if (!active) return;
    elapsed += dt;
    if (elapsed >= chatEnd + 3.5) return finish();
    const chatting = elapsed >= 3 && elapsed < chatEnd;
    speech.hidden = chatting;
    phone.hidden = !chatting;
    if (elapsed >= chatEnd) {
      if (!translation.isConnected) {
        line.textContent = "¡Vamos a un bar de tapas español!";
        speech.append(translation);
      }
      return;
    }
    if (!chatting) return;
    const letters = Math.min(question.length, Math.floor((elapsed - 3.5) * 38));
    if (letters !== textLength) {
      prompt.textContent = "Даша · " + question.slice(0, Math.max(0, letters));
      textLength = letters;
    }
    answers.forEach((answer, i) => {
      const hidden = elapsed < messageTimes[i];
      if (answer.hidden !== hidden) {
        answer.hidden = hidden;
        conversation.scrollTop = conversation.scrollHeight;
      }
    });
    typing.hidden = elapsed < 6.2 || elapsed >= 13.2;
  }
  function skipLine() {
    if (!active) return;
    if (elapsed < 3) elapsed = 3;
    else if (elapsed < chatEnd) elapsed = messageTimes.find(time => time > elapsed) ?? chatEnd;
    else return finish();
    advance(0);
  }
  return { start, finish, advance, skipLine, get active() { return active; } };
}
