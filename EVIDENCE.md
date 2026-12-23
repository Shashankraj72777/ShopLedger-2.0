# ShopLedger 2.0 · Codex evidence pack

[Interactive demo](https://shashankraj72777.github.io/ShopLedger-2.0/) · [Source history](https://github.com/Shashankraj72777/ShopLedger-2.0/commits/main/) · [Release](https://github.com/Shashankraj72777/ShopLedger-2.0/releases/tag/v2.0.0) · [Setup](README.md)

## Scope, authorship and timing

The participant selected retail management and asked for a new individual build. Codex, using GPT-6, drafted the plan, wrote the implementation and tests, reviewed the changes, exercised Chrome, captured screenshots and used Git and the GitHub CLI to ship the project. No other model or delegated coding agent was used in this build. No model calls are made by the application.

The workshop inspired the general subject. This project starts in an empty repository and asks a different question: how can a grocer allocate a limited supplier budget using recent demand? The code, catalogue, historical transactions, artwork and interface were created for this project. No source files, private configuration, shop data or history were imported from the earlier application.

The first commit was recorded on **23 December 2026 at 16:46:49 IST** (11:16:49 UTC). The work was completed in one session. Git timestamps are the development record. The participant's official challenge window was not supplied, so this document does not certify date eligibility.

## Eight stages

| Stage | Codex work | Inspect or reproduce |
| --- | --- | --- |
| 1. Understand | Framed the problem around stock cover, cash constraints and uncollected credit. Distinguished assumptions from research. | [Problem and success criteria](docs/PLAN.md) |
| 2. Plan | Chose a browser-local ledger, integer paise and a deterministic rule for buying whole units. | [Planning commit 71a327d](https://github.com/Shashankraj72777/ShopLedger-2.0/commit/71a327d7b7530dabb3cdea1fcf04058d8fe447e1) and [architecture](docs/architecture.svg) |
| 3. Build | Implemented [pricing, collections and purchasing](src/core.mjs) in f4c5b7e. Added the [interactive workspace](src/app.mjs) in 40ca0ae. The [sample generator](src/sample.mjs) uses a fixed sequence and dates relative to the visitor's day. | Try the ₹500 supplier run in the [walkthrough](README.md). |
| 4. Test | Wrote ten tests first. At 6388a73 the initial run stopped at a missing module. After implementation all ten passed. Added four tests during review. | [Current suite](tests/core.test.mjs), [browser script](qa/browser.cjs) and results below |
| 5. Review | Found a lost supplier balance on reload and missing delivery visibility. Added a failing test, fixed both issues and corrected a navigation wait in the browser test. | [Findings and limits](docs/REVIEW.md) · [Failing snapshot](https://github.com/Shashankraj72777/ShopLedger-2.0/commit/1c1e0ba3a1ae13e9ca9c4b97ab2368a488724bc2) · [Fix](https://github.com/Shashankraj72777/ShopLedger-2.0/commit/584438e5ddb9e1b45c516b0c5f5bab81db6b360a) |
| 6. Document | Added [agent instructions](AGENTS.md), setup, model limitations, a diagram and Chrome captures. | [Overview](docs/screenshots/overview.png) · [Planner](docs/screenshots/plan.png) · [Mobile](docs/screenshots/mobile.png) |
| 7. Ship | Published to a new public repository using the GitHub CLI. GitHub Pages serves the static application from main. | [Deployment history](https://github.com/Shashankraj72777/ShopLedger-2.0/actions/runs/51320155043) · [Tagged releases](https://github.com/Shashankraj72777/ShopLedger-2.0/releases) |
| 8. Automate | Configured GitHub Actions with read-only repository permissions on pushes, pull requests and manual runs. Checks execute the Node suite, validate syntax and start the loopback server to check HTML and JavaScript responses. | [Workflow](.github/workflows/checks.yml) · [Run history](https://github.com/Shashankraj72777/ShopLedger-2.0/actions/workflows/checks.yml) |

## Reproduce the test and review evidence

Run `node --test` on Node 22+. The local run on Node 22.19.0 passed **14 of 14** with no skips. To inspect the historical regression without editing the current checkout, run the following from a clone with Git history. The first test run intentionally fails.

```sh
git worktree add --detach ../shopledger-review 1c1e0ba
(cd ../shopledger-review && node --test)
node --test
```

At 1c1e0ba the delivery test expected 1,000 paise remaining and received undefined. Thirteen other checks passed. At 584438e the unused budget is part of the persisted shop. No history was backdated to simulate a longer development period.

## Browser evidence

The app itself requires no installed packages. For optional browser QA, install Google Chrome and run these commands from the project root with the local server already running in another terminal.

```sh
npm install --prefix .qa --ignore-scripts --no-audit --no-fund playwright-core@1.66.1
node qa/browser.cjs
```

The script uses a temporary browser profile. It checks the buying plan, receipt of stock, reload, a manual stock entry, credit checkout, PDF generation in memory, collection, expense entry, a CSV download, invoice checks, reset, and horizontal overflow on seven views at 390 px. These browser checks are separate from CI. Set CAPTURE=1 only when updating screenshot files intentionally.

Two local runs passed. The ₹500 plan spent ₹402, left ₹98 and recorded three units of oil. A 10% discounted basket came to ₹779.63 on screen and on the receipt. The daily report displayed 13 of 13 checked with zero discrepancies. PDF generation was exercised without a physical printer.

## Published checks

[GitHub Actions run 51320163355](https://github.com/Shashankraj72777/ShopLedger-2.0/actions/runs/51320163355) passed and [Pages run 51320155043](https://github.com/Shashankraj72777/ShopLedger-2.0/actions/runs/51320155043) deployed the application. The signed-out Chrome scenario then passed against the public URL with the same ₹779.63 total and 13 reconciled invoices.

```sh
node qa/browser.cjs https://shashankraj72777.github.io/ShopLedger-2.0/
```
