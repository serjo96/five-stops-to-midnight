import "./disclaimer.css";

export async function showDisclaimer(onConfirm: () => void) {
  const screen = document.createElement("section");
  screen.id = "disclaimer";
  screen.setAttribute("aria-labelledby", "disclaimer-title");
  screen.tabIndex = -1;
  screen.innerHTML = `
    <div class="notice">
      <small>Five Stops to Midnight</small>
      <h1 id="disclaimer-title">ДИСКЛЕЙМЕР</h1>
      <p>Большинство представленных в данной игре ситуаций частично или полностью вымышлены.</p>
      <p>В связи с недостатком информации были использованы последние известные разработчику данной игры факты, обрывки воспоминаний и его местами нездоровая фантазия, дабы создать прекрасный воображаемый виртуальный мир с <span>феечками, бабочками<span class="magic" aria-hidden="true"><i></i><i></i><i></i><b></b><b></b><b></b></span></span>, красивыми местами и всякой прочей хуетой.</p>
      <p>За достоверность вымышленных событий разработчик ответственности не несёт, но искренне надеется, что хотя бы реальные события он запомнил правильно.</p>
      <p>Приятного путешествия!</p>
      <button type="button">Допустим, так всё и было</button>
    </div>`;

  const game = Array.from(document.body.children).filter(
    (element): element is HTMLElement => element instanceof HTMLElement && !element.inert,
  );
  for (const element of game) element.inert = true;
  document.body.append(screen);
  screen.focus();
  const button = screen.querySelector("button")!;
  await new Promise<void>((resolve) => {
    button.onclick = () => {
      onConfirm();
      resolve();
    };
  });
  button.disabled = true;
  await screen.animate([{ filter: "brightness(1)" }, { filter: "brightness(0)" }], {
    duration: 450,
    fill: "forwards",
  }).finished;
  screen.remove();
  for (const element of game) element.inert = false;
}
