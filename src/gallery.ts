// Public domain reproductions from Wikimedia Commons.
const paintings = [
  {
    // File:Klimt_-_Der_Kuss.jpeg
    image: "vienna-kiss.webp",
    title: "«Поцелуй»",
    artist: "Густав Климт",
    comment: "Обрати внимание на орнаменты: прямоугольники на его одежде, круги и цветы на её платье. Два совершенно разных узора, которые издалека сливаются в одно золотое пятно.",
    year: "1907–1908",
  },
  {
    // File:Gustav_Klimt,_1907,_Adele_Bloch-Bauer_I,_Neue_Galerie_New_York.jpg
    image: "vienna-adele.webp",
    title: "«Портрет Адели Блох-Бауэр I»",
    artist: "Густав Климт",
    comment: "За возвращение этого портрета семье его первоначальных владельцев велась многолетняя судебная борьба. Именно эта история легла в основу фильма «Женщина в золотом».",
    year: "1907",
  },
  {
    // File:Egon_Schiele_-_Selbstbildnis_-_1912.jpeg
    image: "vienna-schiele.webp",
    title: "«Автопортрет»",
    artist: "Эгон Шиле",
    comment: "В отличие от Климта, Шиле почти полностью отказывается от декоративности. Здесь гораздо важнее напряжение позы, жесты и выражение лица.",
    year: "1912",
  },
];

export function createGallery(dialog: HTMLDialogElement) {
  const image = dialog.querySelector("img")!;
  const title = dialog.querySelector("h2")!;
  const credit = dialog.querySelector("small")!;
  const comment = dialog.querySelector("p")!;
  const view = dialog.querySelector<HTMLElement>(".gallery-view")!;
  const controls = dialog.querySelector<HTMLElement>(".gallery-controls")!;
  const [previous, close, next] = controls.querySelectorAll("button");
  const quiz = dialog.querySelector<HTMLElement>(".gallery-quiz")!;
  const result = dialog.querySelector<HTMLElement>(".gallery-result")!;
  let offered = false;
  let index = 0;

  function move(step: number) {
    quiz.hidden = true;
    view.hidden = controls.hidden = false;
    result.textContent = "";
    index = (index + step + paintings.length) % paintings.length;
    const painting = paintings[index];
    comment.textContent = painting.comment;
    image.src = "./art/" + painting.image;
    image.alt = painting.title;
    title.textContent = painting.title;
    credit.textContent = painting.artist + " · " + painting.year;
    dialog.scrollTop = 0;
  }

  paintings.forEach((painting, choice) => {
    const button = document.createElement("button");
    const thumbnail = new Image();
    thumbnail.src = "./art/" + painting.image;
    thumbnail.alt = "";
    button.append(thumbnail, painting.title);
    button.onclick = () => {
      index = 1;
      move(0);
      result.textContent = choice === index ? "Верно!" : "Это портрет Адели Блох-Бауэр.";
      close.focus({ preventScroll: true });
    };
    quiz.insertBefore(button, quiz.lastElementChild);
  });
  quiz.querySelector("button:last-child")!.addEventListener("click", () => {
    move(0);
    close.focus({ preventScroll: true });
  });

  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  close.onclick = () => dialog.close();
  dialog.onkeydown = event => {
    if (!quiz.hidden) return;
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  };
  let startX = 0;
  image.ontouchstart = event => {
    startX = event.touches[0].clientX;
  };
  image.ontouchend = event => {
    const dx = event.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) move(dx < 0 ? 1 : -1);
  };

  return {
    get open() { return dialog.open; },
    show() {
      if (offered) move(0);
      else {
        offered = true;
        view.hidden = controls.hidden = true;
        quiz.hidden = false;
      }
      dialog.showModal();
      dialog.scrollTop = 0;
    },
  };
}
