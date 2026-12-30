export const moscow = {
  id: "moscow",
  name: "Москва",
  subtitle: "1 января 2026",
  width: 1220,
  start: 340,
  mailbox: 675,
  art: {
    sky: "city.webp",
    path: "path.png",
    lamp: "lamp.png",
    tree: "tree.png",
    bench: "bench.png",
    box: "box.png",
    hero: "hero.png",
    card: "card.webp",
  },
  lamps: [177, 746, 1100],
  benches: [246, 969],
  trees: [50, 882, 1260],
  message: "Зимой на Малой Бронной я узнала, что снова лечу в Таиланд.",
};

export const bangkok = {
  ...moscow,
  id: "bangkok",
  width: 1680,
  name: "Бангкок",
  subtitle: "После дождя",
  art: {
    ...moscow.art,
    sky: "bangkok.webp",
    hero: "summer.png",
    card: "thai.webp",
    tree: "sathorn-tree.png",
    bench: "shelter.png",
    lamp: "streetlight.png",
  },
  trees: [1050],
  benches: [],
  lamps: [198, 675, 1135, 1610],
  message:
    "Я всё смотрела вверх. Казалось, кто-то вынул из стеклянной башни целую спираль кубиков. А внизу, в лужах, светились окна.",
};

export const vienna = {
  ...bangkok,
  id: "vienna",
  width: 1220,
  name: "Вена",
  subtitle: "Конец лета",
  art: {
    ...bangkok.art,
    sky: "vienna-street.webp",
    path: "tram.png",
    tree: "linden.png",
    bench: "cafe.png",
    lamp: "lantern.png",
    card: "vienna.webp",
  },
  trees: [52, 1170],
  benches: [193, 283, 510, 616, 868, 987],
  lamps: [123, 755, 1085],
  message:
    "Я допивала кофе на террасе, когда зазвенел трамвай. На скатерть упал первый жёлтый лист.",
};

export const beijing = {
  ...bangkok,
  id: "beijing",
  width: 1220,
  name: "Пекин",
  subtitle: "Вечер в центре",
  art: {
    ...bangkok.art,
    sky: "beijing-plaza.webp",
    bench: "marble.png",
    lamp: "plaza-light.png",
    card: "beijing.webp",
  },
  trees: [],
  benches: [],
  lamps: [369, 1030],
  message:
    "Я задержалась у витрины с красным платьем. В стекле рядом со мной зажигались окна небоскрёбов.",
};

export const pyongyang = {
  ...vienna,
  id: "pyongyang",
  name: "Пхеньян",
  subtitle: "Сумерки над Тэдонганом",
  art: {
    ...vienna.art,
    sky: "pyongyang.webp",
    path: "taedong-walk.webp",
    card: "pyongyang.webp",
  },
  trees: [],
  benches: [],
  lamps: [125, 822, 1165],
  message:
    "Я смотрела, как в реке дрожит красный огонёк башни. В кармане осталась последняя открытка. На ней — снег и знакомая набережная.",
};

export const route = [moscow, bangkok, vienna, beijing, pyongyang];

const spruceX = 1350;
export const finale = {
  width: moscow.width * 1.5,
  midnight: 925,
  tree: spruceX,
  bench: spruceX - 125,
  letter: spruceX - 49,
  trees: [50, 685, 1070, 1550],
  benches: [246, 565, spruceX - 125, 1655],
  lamps: [177, 425, 805, 1140, 1460, 1730],
};
