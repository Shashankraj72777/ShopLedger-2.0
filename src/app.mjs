import {
  apply,
  balances,
  bill,
  day,
  demand,
  plan,
  stats,
  verify,
} from "./core.mjs";
import { sample } from "./sample.mjs";
import { icon } from "./icons.mjs";

const $ = (q) => document.querySelector(q),
  key = "shopledger-v2.practice.1";
const money = (n) =>
  (n / 100).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: n % 100 ? 2 : 0,
  });
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const label = (d) =>
  new Date(d + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
const fmt = (n) => Number(n).toFixed(1);
const pages = {
  overview: "Overview",
  sales: "Sales",
  inventory: "Inventory",
  buying: "Buying plan",
  credit: "Khata",
  expenses: "Expenses",
  reports: "Reports",
};
const hints = {
  overview: "A snapshot of your store",
  sales: "Recorded sales and printable invoices",
  inventory: "On hand and recent demand",
  buying: "Plan your next seven days of stock",
  credit: "Credit accounts and collections",
  expenses: "Track day-to-day operating costs",
  reports: "Sales, costs and tax reconciliation",
};
const btn = (action, text, i = "", style = "") =>
  `<button class="${style}" data-action="${action}">${i ? icon(i) : ""}${text}</button>`;
const badge = (text, color = "") =>
  `<span class="badge ${color}">${text}</span>`;
const panel = (title, body, action = "") =>
  `<section class="panel"><div class="bar"><h2>${title}</h2>${action}</div>${body}</section>`;
const table = (heads, rows) =>
  `<div class="scroll"><table><thead><tr>${heads
    .split("|")
    .map((h) => "<th>" + h + "</th>")
    .join(
      "",
    )}</tr></thead><tbody>${rows.length ? rows.map((r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("") : '<tr><td colspan="9">No entries in this period.</td></tr>'}</tbody></table></div>`;
const dialog = $("dialog");
let s,
  days = 7,
  budget = 300000,
  page = "overview",
  timer;
function notify(msg) {
  $("#toast").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 4200);
}
try {
  s = JSON.parse(localStorage.getItem(key)) || sample();
  localStorage.setItem(key, JSON.stringify(s));
} catch {
  s = sample();
  notify("Storage unavailable. Allow site storage to save changes.");
}
budget = s.budget ?? budget;
const customer = (id) =>
  s.people.find((p) => p.id === id)?.name || "Counter sale";
const product = (p) => `<b>${p.name}</b><small>${p.unit}</small>`;
const period = () =>
  `<label class="range">${icon("calendar")}<select aria-label="Period" id="period">${[1, 7, 30].map((n) => `<option value="${n}" ${days === n ? "selected" : ""}>${n === 1 ? "Today" : "Last " + n + " days"}</option>`).join("")}</select></label>`;
function card(title, value, i, detail) {
  return `<section class="stat"><div><span class="tile">${icon(i)}</span>${title}</div><strong>${value}</strong><small>${detail}</small></section>`;
}
function change(n, b) {
  if (!b) return "No previous comparison";
  const v = ((n - b) * 100) / Math.abs(b);
  return (
    badge((v >= 0 ? "+" : "") + fmt(v) + "%", v < 0 ? "amber" : "") +
    " vs prior period"
  );
}
function chart(a) {
  const count = days === 1 ? 1 : days;
  const rows = Array.from({ length: count }, (_, i) => {
    const d = day(i + 1 - count);
    return {
      d,
      y: a.sales.filter((x) => x.date === d).reduce((n, x) => n + x.net, 0),
    };
  });
  const step = Math.max(
    10000,
    Math.ceil(Math.max(...rows.map((r) => r.y)) / 40000) * 10000,
  );
  const max = 4 * step;
  const xy = rows.map(({ y }, i) => [
    count === 1 ? 310 : 54 + (512 * i) / (count - 1),
    201 - (178 * y) / max,
  ]);
  const points = xy.map((x) => x.join(",")).join(" ");
  return `<svg class="chart" viewBox="0 0 595 237" aria-label="Daily sales before tax" role="img"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#26bc91" stop-opacity=".25"/><stop offset="1" stop-color="#26bc91" stop-opacity=".01"/></linearGradient></defs>
 ${[0, 1, 2, 3, 4].map((i) => `<path d="M54 ${201 - i * 44.5}h512" stroke="#dfe8e5" stroke-dasharray="4 4"/><text x="44" y="${205 - i * 44.5}" text-anchor="end">${money(i * step)}</text>`).join("")}
 ${count === 1 ? `<rect x="274" y="${xy[0][1]}" width="72" height="${201 - xy[0][1]}" rx="6" fill="#11876a"/>` : `<polygon points="54,201 ${points} 566,201" fill="url(#fade)"/><polyline points="${points}" fill="none" stroke="#078465" stroke-width="3.5" stroke-linejoin="round"/>`}
 ${xy.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${days === 30 ? 3 : 5}" fill="white" stroke="#078465" stroke-width="2.5"><title>${label(rows[i].d)} · ${money(rows[i].y)}</title></circle>${days !== 30 || i % 6 === 0 || i === 29 ? `<text x="${x}" y="226" text-anchor="middle">${label(rows[i].d)}</text>` : ""}`).join("")}</svg>`;
}
function saleRows(sales) {
  return table(
    "Bill|Date|Customer|Payment|Total|Receipt",
    sales
      .slice()
      .reverse()
      .map((e) => [
        "#" + e.number,
        label(e.date),
        customer(e.account),
        badge(e.account ? "Credit" : "Cash", e.account ? "amber" : ""),
        "<b>" + money(e.due) + "</b>",
        btn("receipt:" + e.number, "View", "", "link"),
      ]),
  );
}
function overview(a) {
  const prev = stats(s, days, days),
    accounts = balances(s),
    gaps = plan(s, budget);
  const debt = accounts.reduce((n, p) => n + p.balance, 0);
  return (
    '<div class="cards">' +
    card("Net sales", money(a.net), "cash", change(a.net, prev.net)) +
    card(
      "Operating profit",
      money(a.profit),
      "up",
      change(a.profit, prev.profit),
    ) +
    card(
      "Bills issued",
      a.sales.length,
      "sales",
      money(Math.round(a.net / (a.sales.length || 1))) + " average sale",
    ) +
    card(
      "Khata due",
      money(debt),
      "credit",
      accounts.filter((p) => p.overdue).length + " overdue accounts today",
    ) +
    "</div>" +
    `<div class="split"><section class="panel graph"><div class="bar"><h2>Sales trend</h2><small>Excluding tax</small></div>${chart(a)}</section>
 <section class="focus"><div class="bar"><h2>Stock watch</h2>${icon("inventory")}</div>
 <p>${gaps.rows.length} products below 7 days of cover</p>
 ${
   gaps.rows
     .slice(0, 3)
     .map(
       (p) =>
         `<div class="cover"><div><b>${p.name}</b><span>${fmt(p.cover)} days</span></div><progress value="${p.cover}" max="7"></progress></div>`,
     )
     .join("") || "<p>Demand is covered at the current pace.</p>"
 }
 ${btn("go:buying", "Plan purchases", "arrow")}</section></div>` +
    panel(
      "Recent sales",
      saleRows(a.sales.slice(-5)),
      btn("go:sales", "View all", "arrow", "link"),
    )
  );
}
function buying() {
  const p = plan(s, budget);
  return (
    `<div class="focus planner"><div><h2>Supplier budget</h2><p>Based on the last seven days of sales</p></div><form id="budgetForm"><label>Available ₹<input required type="number" name="budget" min="0" max="10000000" step=".01" value="${budget / 100}"></label><button>Update plan</button></form></div>
 <div class="cards trio">${card("Planned spend", money(p.spend), "buying", p.rows.reduce((n, x) => n + x.buy, 0) + " units") + card("Budget left", money(p.left), "cash", "After suggested purchases") + card("Remaining gaps", p.rows.filter((x) => x.buy < x.gap).length, "inventory", "Products still below target")}</div>` +
    panel(
      "Suggested purchases",
      table(
        "Product|Sold / 7d|Stock|Cover|Gap|Buy|Spend",
        p.rows.map((x) => [
          product(x),
          x.sold,
          x.stock,
          fmt(x.cover) + " days",
          x.gap,
          "<b>" + x.buy + "</b>",
          money(x.buy * x.cost),
        ]),
      ),
      p.spend ? btn("receive", "Receive stock", "plus", "primary") : "",
    ) +
    '<p class="note">Target stock equals the last seven days of sales. Shortest cover comes first, then higher margin per unit. The plan buys whole units within budget. Receiving stock adds inventory at cost. It does not record a second operating expense.</p>'
  );
}
function inventory() {
  const deliveries = s.events
    .filter((e) => e.units)
    .reverse()
    .map((e) => [
      e.date,
      e.kind === "receive" ? "Buying plan" : "Manual",
      e.units
        .map((u) => s.items.find((p) => p.id === u.id).name + " × " + u.qty)
        .join("<br>"),
      money(e.amount),
    ]);
  const items = demand(s).sort((a, b) => b.sold - a.sold);
  return (
    panel(
      "Stock by units sold",
      table(
        "Product|Cost|Price|Tax|On hand|Sold / 7d|Cover|",
        items.map((p) => [
          product(p),
          money(p.cost),
          money(p.price),
          p.rate + "%",
          p.stock,
          p.sold,
          badge(
            p.sold ? fmt((p.stock * 7) / p.sold) + " days" : "No sales",
            p.sold > p.stock ? "amber" : "",
          ),
          btn("restock:" + p.id, "Add stock", "", "link"),
        ]),
      ),
      btn("go:buying", "Buying plan", "arrow", "link"),
    ) + panel("Deliveries", table("Date|Source|Received|Cost", deliveries))
  );
}
function credit() {
  return (
    panel(
      "Outstanding balances",
      table(
        "Customer|Limit|Outstanding|Oldest unpaid|Status|",
        balances(s).map((p) => [
          p.name,
          money(p.limit),
          money(p.balance),
          p.oldest || "—",
          badge(
            p.overdue ? "Overdue" : p.balance ? "Open" : "Paid",
            p.overdue ? "amber" : "",
          ),
          p.balance ? btn("payment:" + p.id, "Collect", "", "link") : "—",
        ]),
      ),
    ) +
    '<p class="note">Payments settle the oldest bill first. Balances become overdue after 14 days.</p>' +
    panel(
      "Collections",
      table(
        "Date|Customer|Amount",
        s.events
          .filter((e) => e.kind === "payment")
          .reverse()
          .map((e) => [e.date, customer(e.account), money(e.amount)]),
      ),
    )
  );
}
function costs() {
  return panel(
    "Operating expenses",
    table(
      "Date|Expense|Amount",
      s.events
        .filter((e) => e.kind === "expense")
        .reverse()
        .map((e) => [e.date, esc(e.label), money(e.amount)]),
    ),
    btn("expense", "Log expense", "plus", "primary"),
  );
}
function reports(a) {
  let ok = a.sales.filter(verify).length;
  return (
    '<div class="cards trio">' +
    card("Gross profit", money(a.margin), "up", "Net sales less item costs") +
    card("Expenses", money(a.expenses), "expenses", "Operating costs") +
    card(
      "Operating profit",
      money(a.profit),
      "cash",
      "Gross profit less expenses",
    ) +
    "</div>" +
    panel(
      "Invoice reconciliation",
      table("Net sales|Tax|Billed|Checked|Discrepancies", [
        [
          money(a.net),
          money(a.tax),
          money(a.net + a.tax),
          ok + " / " + a.sales.length,
          a.sales.length - ok,
        ],
      ]),
      btn("csv", "Export CSV", "download"),
    ) +
    panel(
      "Product performance",
      table(
        "Product|Units sold|Net sales|Gross profit",
        demand(s, days)
          .sort((x, y) => y.sold - x.sold)
          .map((p) => {
            const lines = a.sales.flatMap((e) =>
              e.lines.filter((l) => l.id === p.id),
            );
            return [
              product(p),
              p.sold,
              money(lines.reduce((n, l) => n + l.net, 0)),
              money(lines.reduce((n, l) => n + l.margin, 0)),
            ];
          }),
      ),
    ) +
    '<p class="note">Reconciliation checks each saved bill against its original quantities, prices, discount and illustrative tax rates. Use print for a paper report.</p>' +
    btn("print", "Print report", "print")
  );
}
function render() {
  page = Object.hasOwn(pages, location.hash.slice(1))
    ? location.hash.slice(1)
    : "overview";
  $("nav").innerHTML = Object.entries(pages)
    .map(
      ([k, v]) =>
        `<a href="#${k}" ${k === page ? 'aria-current="page"' : ""}>${icon(k)}${v}</a>`,
    )
    .join("");
  $("header").innerHTML =
    `<div><h1>${pages[page]}</h1><small>${hints[page]}</small></div><div class="tools">${["overview", "sales", "reports"].includes(page) ? period() : ""}${btn("sale", "New sale", "plus", "primary")}</div>`;
  const a = stats(s, days);
  $("#content").innerHTML = {
    overview,
    sales: (a) =>
      panel(
        "Sales register",
        saleRows(a.sales),
        btn("csv", "Export CSV", "download"),
      ),
    inventory,
    buying,
    credit,
    expenses: costs,
    reports,
  }[page](a);
}
function modal(title, body, submit = "", kind = "") {
  dialog.innerHTML = `<div class="bar"><h2 id="modalTitle">${title}</h2><button aria-label="Close" data-action="close">${icon("close")}</button></div><form id="entry" data-kind="${kind}">${body}<p role="alert" id="err"></p>${submit ? '<button class="primary">' + submit + "</button>" : ""}</form>`;
  if (!dialog.open) dialog.showModal();
}
function sale() {
  modal(
    "New sale",
    `<div class="items">${s.items.map((p) => `<label>${product(p)}<span>${money(p.price)} <small>${p.stock} left</small></span><input type="number" aria-label="${p.name} quantity" name="q${p.id}" placeholder="0" min="0" max="${p.stock}" ${p.stock ? "" : "disabled"}></label>`).join("")}</div>
 <div class="tools"><label>Discount %<input name="discount" type="number" min="0" max="100" value="0"></label><label>Payment<select name="account"><option value="0">Cash</option>${s.people.map((p) => `<option value="${p.id}">Khata · ${p.name}</option>`).join("")}</select></label></div><div id="preview"></div>`,
    "Complete sale",
    "sale",
  );
  preview();
}
function saleData() {
  const form = new FormData($("#entry"));
  const basket = {};
  for (const p of s.items) {
    const n = Number(form.get("q" + p.id));
    if (n) basket[p.id] = n;
  }
  return {
    kind: "sale",
    basket,
    discount: +form.get("discount"),
    account: +form.get("account"),
  };
}
function preview() {
  const out = $("#preview");
  try {
    const data = saleData(),
      b = bill(s.items, data.basket, data.discount);
    out.innerHTML = `<small>Subtotal ${money(b.gross)} · Saved ${money(b.gross - b.net)} · Tax ${money(b.tax)}</small><h2>Amount due ${money(b.due)}</h2>`;
  } catch (e) {
    out.textContent = e.message;
  }
}
function receipt(e) {
  modal(
    "Bill #" + e.number,
    `<div class="ticket"><b>Mint Market · Demo only</b><p>${e.date} · ${customer(e.account)} · ${e.account ? "Khata" : "Cash"}</p>${table(
      "Item|Qty|Tax|Amount",
      e.lines.map((l) => [
        l.name,
        l.qty,
        l.rate + "% · " + money(l.tax),
        money(l.net + l.tax),
      ]),
    )}
 <p>Gross ${money(e.gross)} · Discount ${money(e.gross - e.net)}</p><p>Net ${money(e.net)} · GST ${money(e.tax)}</p><h2>Total ${money(e.due)}</h2><small>Illustrative receipt · Not a valid tax invoice</small></div>` +
      btn("print", "Print receipt", "print", "primary"),
  );
}
function csv() {
  const list = [
    [
      "Date",
      "Bill",
      "Payment",
      "Net INR",
      "GST INR",
      "Total INR",
      "Gross profit INR",
      "Reconciled",
    ],
    ...stats(s, days).sales.map((e) => [
      e.date,
      e.number,
      e.account ? "Khata" : "Cash",
      ...[e.net, e.tax, e.due, e.margin].map((n) => (n / 100).toFixed(2)),
      verify(e),
    ]),
  ];
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([list.map((r) => r.join(",")).join("\r\n")], { type: "text/csv" }),
  );
  link.download = "sales-" + day() + "-" + days + "d.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function save(next) {
  if (localStorage.getItem(key) !== JSON.stringify(s))
    throw Error("Store changed in another tab. Reload before continuing.");
  localStorage.setItem(key, JSON.stringify(next));
  s = next;
}
const field = (max = 1e7) =>
  `<label>Amount ₹<input name="amount" type="number" step=".01" min=".01" max="${max}" required></label>`;
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  event.preventDefault();
  const [act, n] = target.dataset.action.split(":"),
    id = Number(n);
  if (act === "go") location.hash = n;
  if (act === "close") dialog.close();
  if (act === "sale") sale();
  if (act === "receipt") receipt(s.events.find((e) => e.number === id));
  if (act === "print") window.print();
  if (act === "csv") csv();
  if (act === "payment") {
    const p = balances(s).find((x) => x.id === id);
    modal(
      "Collect from " + p.name,
      "<p>Outstanding " +
        money(p.balance) +
        '</p><input type="hidden" name="account" value="' +
        id +
        '">' +
        field(p.balance / 100),
      "Record payment",
      act,
    );
  }
  if (act === "expense")
    modal(
      "Log expense",
      '<label>Description<input required name="label" maxlength="60" placeholder="e.g. Delivery fee"></label>' +
        field(),
      "Save expense",
      act,
    );
  if (act === "restock")
    modal(
      "Receive " + s.items.find((x) => x.id === id).name,
      '<input type="hidden" name="id" value="' +
        id +
        '"><label>Units received<input name="qty" type="number" min="1" max="1000" required></label>',
      "Add stock",
      act,
    );
  if (act === "receive") {
    const p = plan(s, budget);
    modal(
      "Confirm delivery",
      table(
        "Product|Units|Cost",
        p.rows
          .filter((x) => x.buy)
          .map((x) => [x.name, x.buy, money(x.buy * x.cost)]),
      ) + "<p>Confirm these items have arrived before increasing stock.</p>",
      "Receive " + money(p.spend) + " of stock",
      act,
    );
  }
  if (act === "reset")
    modal(
      "Reset this demo?",
      "<p>This removes your changes in this browser and restores the fictional sample store.</p>",
      "Reset demo",
      act,
    );
});
document.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target,
    data = Object.fromEntries(new FormData(form));
  if (form.id === "budgetForm") {
    try {
      const next = structuredClone(s);
      next.budget = Math.round(data.budget * 100);
      save(next);
      budget = s.budget;
      render();
    } catch (err) {
      notify(err.message);
    }
    return;
  }
  const kind = form.dataset.kind;
  if (!kind) return;
  try {
    const next = kind === "reset" ? sample() : structuredClone(s);
    const e =
      kind === "reset"
        ? null
        : apply(
            next,
            kind === "sale"
              ? saleData()
              : {
                  kind,
                  amount: Math.round(data.amount * 100),
                  label: data.label,
                  id: +data.id,
                  account: +data.account,
                  qty: +data.qty,
                  budget,
                },
          );
    save(next);
    if (kind === "receive") budget = s.budget;
    if (kind === "reset") {
      days = 7;
      budget = 300000;
    }
    dialog.close();
    render();
    if (kind === "sale") receipt(e);
    else notify(kind === "reset" ? "Sample store restored" : "Entry saved");
  } catch (err) {
    $("#err").textContent = err.message;
  }
});
document.addEventListener("input", (e) => {
  if (e.target.closest("#entry") && $("#preview")) preview();
  if (e.target.name === "budget")
    document
      .querySelector('[data-action="receive"]')
      ?.setAttribute("disabled", "");
});
document.addEventListener("change", (e) => {
  if (e.target.id === "period") {
    days = +e.target.value;
    render();
  }
});
window.addEventListener("hashchange", () => {
  dialog.close();
  render();
  scrollTo(0, 0);
});
render();
