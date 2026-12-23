# ShopLedger 2.0

[Launch the demo](https://shashankraj72777.github.io/ShopLedger-2.0/) · [Release v2.0.0](https://github.com/Shashankraj72777/ShopLedger-2.0/releases/tag/v2.0.0) · [Codex evidence](EVIDENCE.md) · [Tests](tests/core.test.mjs) · [Checks](https://github.com/Shashankraj72777/ShopLedger-2.0/actions/workflows/checks.yml)

**What should a grocer buy with ₹3,000?** ShopLedger 2.0 ranks products by how soon they could sell out, fits whole units into a supplier budget and shows which shortages remain. Sales, costs, collections and restocking all feed the same fictional store.

![Mint Market dashboard with seven-day sales and stock cover](docs/screenshots/overview.png)

## Try it in two minutes

1. Open **Buying plan**. A fresh sample starts at ₹3,000. Enter ₹500 and select **Update plan**. Sunflower oil is first because it has less than a day of cover.
2. Select **Receive stock**, confirm the three units and refresh. ₹98 remains after spending ₹402. Open **Inventory** to inspect the delivery. Manual stock receipts are independent of the supplier budget.
3. Select **New sale**. Sell one rice pack and two bottles of sunflower oil with 10% off. Choose **Khata · Maple Pantry**. The total is ₹779.63, including tax rounded separately for each line. Print the receipt or save it as PDF.
4. Collect ₹50 in **Khata**. The debt falls without adding sales. In **Expenses**, record a delivery fee. Compare gross and operating profit in **Reports**, verify the invoices and download the selected period's sales CSV.
5. **Reset demo** restores the sample store. Use fictional inputs only.

![Budget and suggested quantities](docs/screenshots/plan.png)

## Run locally

Use Node.js 22 or later. No runtime packages, credentials or database setup are required.

```sh
git clone https://github.com/Shashankraj72777/ShopLedger-2.0.git
cd ShopLedger-2.0
node --test
node server.mjs
```

Open [127.0.0.1:4173](http://127.0.0.1:4173/) in a modern browser. Stop with Ctrl+C. For a downloaded release, extract the ZIP and run the last two commands in the folder containing server.mjs. Use HTTP for ES modules.

## How the decisions work

- The target is seven days of sales. Cover in days is 7 × stock / units sold. With no recent demand, no purchase is suggested. The plan prioritises shortest cover, then highest unit margin. It can leave a product partially filled.
- Monetary values are stored in paise. Net sales exclude tax. Gross profit subtracts the cost of sold goods. Operating profit also subtracts expenses. Receiving inventory does not double count that cost.
- Oldest credit bills are settled first. An unpaid bill aged 14 days or more is overdue. Stored line figures support reprints and discrepancy checks.
- The first visit generates 60 days of fictional sales, 12 products and five example credit accounts. The app saves changes locally in this browser. There is no shared account, network database or real payment. Use one tab and no private information.

![Application architecture](docs/architecture.svg)

[Initial plan](docs/PLAN.md) · [Review and limitations](docs/REVIEW.md) · [Mobile checkout](docs/screenshots/mobile.png) · [Agent guide](AGENTS.md)
