import { apply, day } from "./core.mjs";
const catalogue = [
  ["Basmati rice", "5 kg", 495, 385, 5, 5],
  ["Sunflower oil", "1 L", 165, 134, 5, 3],
  ["Assam tea", "250 g", 145, 103, 5, 6],
  ["Whole wheat flour", "5 kg", 278, 222, 5, 10],
  ["Toor dal", "1 kg", 155, 115, 5, 8],
  ["Cow ghee", "500 ml", 345, 269, 12, 21],
  ["Filter coffee", "200 g", 225, 165, 12, 34],
  ["Cashews", "250 g", 265, 198, 5, 48],
  ["Turmeric powder", "100 g", 46, 30, 5, 38],
  ["Oat biscuits", "200 g", 60, 44, 18, 42],
  ["Coconut oil", "500 ml", 180, 138, 5, 31],
  ["Rock salt", "1 kg", 44, 27, 0, 30],
];
export function sample() {
  const items = catalogue.map(([name, unit, price, cost, rate], i) => ({
    id: i + 1,
    name,
    unit,
    price: price * 100,
    cost: cost * 100,
    rate,
    stock: 10000,
  }));
  const people = [
    "Maple Pantry",
    "Lotus Canteen",
    "Orchid House",
    "Juniper Café",
    "Amber Kitchen",
  ].map((name, i) => ({ name, id: i + 1, limit: 3000000 }));
  const s = { items, people, events: [] };
  let seed = 37;
  const random = (n) => {
    seed = (seed * 48271) % 2147483647;
    return seed % n;
  };
  for (let d = -59; d <= 0; d++) {
    const count = d >= -6 ? [5, 8, 6, 9, 7, 10, 12][6 + d] : 4 + random(6);
    for (let j = 0; j < count; j++) {
      const basket = {};
      for (let i = 0; i < 3; i++) {
        const id = 1 + random(items.length);
        basket[id] = (basket[id] || 0) + 1 + random(2);
      }
      apply(
        s,
        {
          kind: "sale",
          basket,
          discount: random(4) === 0 ? 5 : 0,
          account: d >= -20 && j === 0 && d % 2 === 0 ? 1 + ((-d / 2) % 5) : 0,
        },
        day(d),
      );
    }
    if (d % 3 === 0)
      apply(
        s,
        {
          kind: "expense",
          label: "Local deliveries",
          amount: 18000 + random(100) * 100,
        },
        day(d),
      );
  }
  items.forEach((p, i) => (p.stock = catalogue[i][5]));
  return s;
}
