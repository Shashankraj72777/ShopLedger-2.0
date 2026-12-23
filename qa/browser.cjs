const { chromium } = require("../.qa/node_modules/playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 980 } });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log("error", e.message);
    });
    const click = (q) => p.locator(q).first().click(),
      action = (k) => click('[data-action="' + k + '"]'),
      go = async (k) => {
      await click('a[href="#' + k + '"]');
      await p.waitForSelector('a[aria-current="page"][href="#' + k + '"]');
    },
      fill = (n, v) => p.fill('[name="' + n + '"]', String(v)),
      submit = () => click("#entry button.primary");
    const shot = async (name) => {
      if (process.env.CAPTURE === "1")
        await p.screenshot({ path: "docs/screenshots/" + name + ".png" });
    };
    await p.goto(process.argv[2] || "http://127.0.0.1:4173/");
    await p.waitForSelector(".chart");
    await shot("overview");
    await go("buying");
    await shot("plan");
    await fill("budget", 500);
    await click("#budgetForm button");
    await action("receive");
    await submit();
    await p.waitForSelector("dialog", { state: "hidden" });
    await p.reload();
    await p.waitForSelector("#budgetForm");
    assert.equal(await p.inputValue("[name=budget]"), "98");
    await go("inventory");
    assert((await p.innerText("main")).includes("Sunflower oil × 3"));
    await click('[data-action^="restock"]');
    await fill("qty", 4);
    await submit();
    await go("sales");
    await action("sale");
    await fill("q1", 1);
    await fill("q2", 2);
    await fill("discount", 10);
    await p.selectOption("[name=account]", "1");
    const due = await p.innerText("#preview h2");
    assert(due.includes("779.63"));
    console.log(due);
    await submit();
    await p.waitForSelector(".ticket");
    assert((await p.innerText(".ticket")).includes(due.split(" ").pop()));
    await p.emulateMedia({ media: "print" });
    const pdf = await p.pdf();
    assert(pdf.length > 5000);
    await p.emulateMedia({ media: "screen" });
    await action("close");
    await p.reload();
    await p.waitForSelector("table");
    assert(
      (await p.innerText("tbody tr:first-child")).includes("Maple Pantry"),
    );
    await go("credit");
    await action("payment:1");
    await fill("amount", 50);
    await submit();
    await p.waitForSelector("dialog", { state: "hidden" });
    await go("expenses");
    await action("expense");
    await fill("label", "Demo <Fee>");
    await fill("amount", "20.50");
    await submit();
    assert((await p.innerText("table")).includes("Demo <Fee>"));
    await go("reports");
    await p.selectOption("#period", "1");
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      action("csv"),
    ]);
    assert(!(await file.failure()));
    assert((await p.innerText("tbody tr:first-child")).includes("13 / 13"));
    console.log(await p.innerText("tbody tr:first-child"));
    await action("reset");
    await submit();
    await go("overview");
    await p.setViewportSize({ width: 390, height: 844 });
    for (const page of [
      "overview",
      "buying",
      "inventory",
      "expenses",
      "reports",
      "sales",
      "credit",
    ]) {
      await go(page);
      await p.waitForSelector('[aria-current=page][href="#' + page + '"]');
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        page,
      );
    }
    await action("sale");
    await fill("q1", 1);
    await p.locator("#entry .items").evaluate((e) => (e.scrollTop = 0));
    await shot("mobile");
    assert.deepEqual(errors, []);
    console.log("PASS", p.url());
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
