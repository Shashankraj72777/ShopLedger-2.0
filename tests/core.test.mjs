import test from "node:test";
import assert from "node:assert/strict";
import {
  bill,
  plan,
  apply,
  stats,
  balances,
  verify,
  day,
} from "../src/core.mjs";
import { sample } from "../src/sample.mjs";
const items = [
  { id: 1, name: "A", price: 10000, cost: 6000, stock: 5, rate: 5 },
  { id: 2, name: "B", price: 20000, cost: 8000, stock: 10, rate: 12 },
];
const state = () => ({
  items: structuredClone(items),
  people: [{ id: 1, name: "Account", limit: 40000 }],
  events: [],
});
const basket = { 1: 1, 2: 1 };
const sale = { kind: "sale", basket, discount: 10, account: 1 };
test("allocate percentage discount before two tax rates", () => {
  const b = bill(items, basket, 10);
  assert.deepEqual(
    b.lines.map((l) => l.tax),
    [450, 2160],
  );
  assert.deepEqual(
    [b.net, b.tax, b.due, b.margin],
    [27000, 2610, 29610, 13000],
  );
});
test("reject empty, oversold, fractional and negative quantities", () => {
  for (const bad of [{}, { 1: 6 }, { 1: 1.5 }, { 1: -1 }, { 3: 1 }])
    assert.throws(() => bill(items, bad, 0));
});
test("credit limit failure leaves stock unchanged", () => {
  const s = state();
  assert.throws(() => apply(s, { ...sale, basket: { 2: 3 } }));
  assert.deepEqual(s, state());
});
test("a partial repayment changes debt without increasing revenue", () => {
  const s = state();
  apply(s, sale);
  apply(s, { kind: "payment", account: 1, amount: 10000 });
  assert.equal(balances(s)[0].balance, 19610);
  assert.equal(stats(s, 1).net, 27000);
  assert.throws(() => apply(s, { kind: "payment", account: 1, amount: 20000 }));
});
test("operating profit excludes tax and subtracts expenses once", () => {
  const s = state();
  apply(s, sale);
  apply(s, { kind: "expense", label: "Power", amount: 5000 });
  assert.equal(stats(s, 1).profit, 8000);
});
test("receipt holds original price and tax after catalog change", () => {
  const s = state();
  apply(s, sale);
  s.items[0].price = 800;
  assert.equal(s.events[0].due, 29610);
  assert.ok(verify(s.events[0]));
  s.events[0].tax++;
  assert.equal(verify(s.events[0]), false);
});
test("prioritize shortest cover, allow partial fills and enforce cap", () => {
  const s = state();
  apply(s, { kind: "sale", basket: { 1: 5, 2: 6 } });
  const p = plan(s, 13000);
  assert.equal(p.rows[0].id, 1);
  assert.equal(p.rows[0].buy, 2);
  assert.equal(p.spend, 12000);
  assert.equal(plan(s, 0).spend, 0);
  apply(s, { kind: "receive", budget: 13000 });
  assert.equal(s.items[0].stock, 2);
  assert.equal(stats(s, 1).expenses, 0);
});
test("ignore sales outside the seven day demand window", () => {
  const s = state();
  apply(s, sale, day(-7));
  assert.equal(plan(s, 9000).rows.length, 0);
});
test("invalid money, discounts and unsafe counts cannot change state", () => {
  const s = state();
  for (const n of [-1, 0, 1.3, NaN, Infinity])
    assert.throws(() =>
      apply(s, { kind: "expense", label: "Test", amount: n }),
    );
  for (const n of [-1, 101, 0.5]) assert.throws(() => bill(items, basket, n));
  assert.deepEqual(s, state());
});
test("generated history balances and never recommends overspending", () => {
  const s = sample();
  assert.ok(s.events.filter((e) => e.kind === "sale").every(verify));
  for (const cap of [1, 15000, 300000, 900000])
    assert.ok(plan(s, cap).spend <= cap);
  assert.ok(plan(s, 300000).spend > 0);
});

test("delivery records the actual units and preserves the unused supplier budget across reloads", () => {
  const s = state();
  apply(s, { kind: "sale", basket: { 1: 5, 2: 6 } });
  const delivery = apply(s, { kind: "receive", budget: 13000 });
  assert.deepEqual(delivery.units, [{ id: 1, qty: 2 }]);
  assert.equal(JSON.parse(JSON.stringify(s)).budget, 1000);
  assert.equal(delivery.amount, 12000);
});
test("credit is overdue on day 14 and oldest bills clear first", () => {
  const s = state();
  apply(s, { kind: "sale", basket: { 1: 1 }, account: 1 }, day(-14));
  apply(s, { kind: "sale", basket: { 1: 1 }, account: 1 }, day(-1));
  assert.equal(balances(s)[0].overdue, true);
  apply(s, { kind: "payment", account: 1, amount: 10500 });
  assert.equal(balances(s)[0].oldest, day(-1));
  assert.equal(balances(s)[0].overdue, false);
});
test("round half paise up, handle a free sale and allow the last unit", () => {
  const one = [
    { id: 1, name: "Test", price: 105, cost: 50, rate: 10, stock: 1 },
  ];
  assert.equal(bill(one, { 1: 1 }).tax, 11);
  assert.equal(bill(one, { 1: 1 }, 100).due, 0);
});
test("seeded sales and post-delivery plans stay within stock limits", () => {
  const s = sample();
  const p = plan(s, 100000000);
  assert.ok(p.rows.every((x) => x.buy === x.gap));
  apply(s, { kind: "receive", budget: 100000000 });
  assert.equal(plan(s, 100000000).rows.length, 0);
  assert.throws(() => apply(s, { kind: "receive", budget: 100000000 }));
});
