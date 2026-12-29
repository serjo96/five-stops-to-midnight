export const freeTable = 510;
export const guestTable = 616;
const labels = {
  walking: "Сесть за столик",
  seated: "Заказать кофе",
  waiting: "Встать",
  served: "Встать",
};

export function createCafe() {
  let state: keyof typeof labels = "walking";
  let elapsed = 0;
  let waiterX = 716;
  let target = guestTable;
  let arrival = 0;
  let servedGuest = false;
  let departure = 0;
  let servedTime = 0;

  function reset() {
    state = "walking";
    elapsed = 0;
    waiterX = 716;
    target = guestTable;
    arrival = departure = 0;
    servedGuest = false;
  }

  function interact() {
    if (state === "walking") state = "seated";
    else if (state === "seated") {
      state = "waiting";
      target = freeTable;
      arrival = departure = 0;
    } else {
      state = "walking";
      target = guestTable;
      arrival = departure = 0;
    }
  }

  function update(dt: number) {
    elapsed += dt;
    if (state === "served") servedTime += dt;
    if (departure > 0) {
      departure = Math.max(0, departure - dt);
      if (!departure) {
        arrival = 0;
        target = guestTable;
      }
    } else if (state === "waiting" || (!servedGuest && elapsed > 1.5)) {
      const distance = target + 36 - waiterX;
      waiterX += Math.sign(distance) * Math.min(Math.abs(distance), dt * 68);
      if (Math.abs(distance) < 0.5) {
        arrival += dt;
        if (arrival >= 1.1) {
          if (target === freeTable) {
            state = "served";
            servedTime = 0;
          }
          else servedGuest = true;
          departure = 1;
        }
      }
    } else {
      waiterX = Math.min(716, waiterX + dt * 38);
      if (waiterX === 716) arrival = 0;
    }
  }

  return {
    reset,
    interact,
    update,
    get label() {
      return labels[state];
    },
    get seated() {
      return state !== "walking";
    },
    get sip() {
      return state === "served" && servedTime % 6 > 1.8 && servedTime % 6 < 3.6;
    },
    get hasCoffee() {
      return state === "served";
    },
    get guestCoffee() {
      return servedGuest;
    },
    get waiterX() {
      return waiterX;
    },
    get serving() {
      return (
        arrival > 0 || ((servedGuest || state === "served") && waiterX < 716 && state !== "waiting")
      );
    },
    get pose() {
      return arrival === 0 || arrival >= 1.1 ? 3 : arrival < 0.45 ? 1 : 2;
    },
    get goingLeft() {
      return (
        state === "waiting" || (!servedGuest && elapsed > 1.5) || departure > 0
      );
    },
  };
}

export type Cafe = ReturnType<typeof createCafe>;
