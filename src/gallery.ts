// Public domain reproductions from Wikimedia Commons.
const paintings = [
  {
    // File:Klimt_-_Der_Kuss.jpeg
    image: "vienna-kiss.webp",
    title: "«Поцелуй»",
    artist: "Густав Климт",
    year: "1907–1908",
    comment: "Присмотрись к одежде. У него на плаще строгие прямоугольники, у неё на платье цветы и круги. А издалека оба узора сливаются в одно золотое пятно.",
  },
  {
    // File:Gustav_Klimt,_1907,_Adele_Bloch-Bauer_I,_Neue_Galerie_New_York.jpg
    image: "vienna-adele.webp",
    title: "«Портрет Адели Блох-Бауэр I»",
    artist: "Густав Климт",
    year: "1907",
    comment: "В фильме «Женщина в золотом» (2015) племянница Адели, Мария Альтман, добивается возвращения портрета, который нацисты отняли у её семьи.",
  },
  {
    // File:Egon_Schiele_-_Selbstbildnis_-_1912.jpeg
    image: "vienna-schiele.webp",
    title: "«Автопортрет»",
    artist: "Эгон Шиле",
    year: "1912",
    comment: "Шиле будто застыл на полпути к повороту. Взгляд сразу цепляется за лицо и руку, а белая одежда почти растворяется в фоне.",
  },
];

export function createGallery(dialog: HTMLDialogElement) {
  const image = dialog.querySelector("img")!;
  const title = dialog.querySelector("h2")!;
  const credit = dialog.querySelector("small")!;
  const comment = dialog.querySelector("p")!;
  const [previous, close, next] = dialog.querySelectorAll("button");
  let index = 0;

  function move(step: number) {
    index = (index + step + paintings.length) % paintings.length;
    const painting = paintings[index];
    image.src = "./art/" + painting.image;
    image.alt = painting.title;
    title.textContent = painting.title;
    credit.textContent = painting.artist + " · " + painting.year;
    comment.textContent = painting.comment;
    dialog.scrollTop = 0;
  }

  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  close.onclick = () => dialog.close();
  dialog.onkeydown = event => {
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
      move(0);
      dialog.showModal();
    },
  };
}
