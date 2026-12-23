export function day(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function check(ok, msg) {
  if (!ok) throw Error(msg);
}
function amount(n, min = 1, max = 1e9) {
  check(
    Number.isSafeInteger(n) && n >= min && n <= max,
    "Enter an amount within the allowed range.",
  );
  return n;
}
const sum = (list, key) => list.reduce((n, x) => n + x[key], 0);
function figures({ id, name, price, cost, rate }, qty, discount) {
  const gross = amount(price * qty);
  const net = gross - Math.round((gross * discount) / 100);
  const tax = Math.round((net * rate) / 100);
  return {
    id,
    name,
    price,
    cost,
    rate,
    qty,
    gross,
    net,
    tax,
    margin: net - cost * qty,
  };
}
function totals(lines) {
  const net = sum(lines, "net"),
    tax = sum(lines, "tax");
  return {
    net,
    tax,
    gross: sum(lines, "gross"),
    due: amount(net + tax, 0),
    margin: sum(lines, "margin"),
  };
}
export function bill(items, basket, discount = 0) {
  amount(discount, 0, 100);
  const lines = Object.entries(basket).map(([key, qty]) => {
    const item = items.find((p) => String(p.id) === key);
    check(
      item && Number.isSafeInteger(qty) && qty > 0 && qty <= item.stock,
      "Check item quantities and available stock.",
    );
    return figures(item, qty, discount);
  });
  check(lines.length, "Add at least one item.");
  return { lines, discount, ...totals(lines) };
}
export function verify(e) {
  try {
    const lines = e.lines.map((l) => figures(l, l.qty, e.discount));
    return (
      lines.length > 0 &&
      lines.every((l, i) =>
        ["net", "tax", "gross", "margin"].every((k) => l[k] === e.lines[i][k]),
      ) &&
      Object.entries(totals(lines)).every(([k, v]) => e[k] === v)
    );
  } catch {
    return false;
  }
}
export function balances(s) {
  return s.people.map((p) => {
    let balance = 0,
      oldest = null,
      paid = 0;
    const invoices = s.events.filter((e) => e.account === p.id);
    for (const e of invoices) if (e.kind === "payment") paid += e.amount;
    for (const e of invoices)
      if (e.kind === "sale") {
        const used = Math.min(paid, e.due);
        paid -= used;
        balance += e.due - used;
        if (used < e.due && !oldest) oldest = e.date;
      }
    return { ...p, balance, oldest, overdue: !!oldest && oldest <= day(-14) };
  });
}
export function stats(s, days, offset = 0) {
  const from = day(1 - days - offset),
    to = day(-offset);
  const events = s.events.filter((e) => e.date >= from && e.date <= to);
  const sales = events.filter((e) => e.kind === "sale");
  const expenses = sum(
    events.filter((e) => e.kind === "expense"),
    "amount",
  );
  const margin = sum(sales, "margin");
  return {
    sales,
    net: sum(sales, "net"),
    margin,
    expenses,
    profit: margin - expenses,
    tax: sum(sales, "tax"),
  };
}
export function demand(s, days = 7) {
  const units = new Map();
  for (const e of stats(s, days).sales)
    for (const l of e.lines) units.set(l.id, (units.get(l.id) || 0) + l.qty);
  return s.items.map((p) => ({ ...p, sold: units.get(p.id) || 0 }));
}
export function plan(s, budget) {
  amount(budget, 0);
  const rows = demand(s)
    .filter((p) => p.sold > p.stock)
    .map((p) => ({
      ...p,
      gap: p.sold - p.stock,
      cover: (7 * p.stock) / p.sold,
    }));
  rows.sort(
    (a, b) =>
      a.cover - b.cover || b.price - b.cost - (a.price - a.cost) || a.id - b.id,
  );
  let left = budget;
  for (const p of rows) {
    p.buy = Math.min(p.gap, Math.floor(left / p.cost));
    left -= p.buy * p.cost;
  }
  return { rows, spend: budget - left, left };
}
export function apply(s, input, date = day()) {
  const { kind, account = 0 } = input;
  const e = { kind, date, number: 1001 + s.events.length };
  const person = balances(s).find((p) => p.id === account);
  if (kind === "sale") {
    Object.assign(e, bill(s.items, input.basket, input.discount), { account });
    if (account)
      check(
        person && person.balance + e.due <= person.limit,
        "Customer credit limit exceeded.",
      );
    for (const line of e.lines)
      s.items.find((p) => p.id === line.id).stock -= line.qty;
  } else if (kind === "payment") {
    check(
      person && amount(input.amount) <= person.balance,
      "Payment exceeds balance.",
    );
    Object.assign(e, { account, amount: input.amount });
  } else if (kind === "expense") {
    check(
      typeof input.label === "string" &&
        input.label.trim().length > 0 &&
        input.label.length <= 60,
      "Enter an expense name.",
    );
    Object.assign(e, {
      label: input.label.trim(),
      amount: amount(input.amount),
    });
  } else if (kind === "receive") {
    const { rows, spend } = plan(s, input.budget);
    check(spend > 0, "No units fit this budget.");
    s.budget = input.budget - spend;
    e.amount = spend;
    e.units = rows.filter((p) => p.buy).map((p) => ({ id: p.id, qty: p.buy }));
    for (const u of e.units) s.items.find((p) => p.id === u.id).stock += u.qty;
  } else if (kind === "restock") {
    const p = s.items.find((x) => x.id === input.id);
    check(p, "Unknown product.");
    amount(input.qty, 1, 1000);
    e.amount = amount(input.qty * p.cost);
    e.units = [{ id: p.id, qty: input.qty }];
    p.stock += input.qty;
  } else throw Error("Unknown entry.");
  s.events.push(e);
  return e;
}
