# 1 · Understand

A fictional neighbourhood grocer has ₹3,000 for a supplier run. A nearly empty
shelf can wait if nobody buys the product, while a fast seller with eight units
may run out tomorrow. Which products should the owner buy first? A second
question is how much of today's sales is still tied up in customer credit.

These are design hypotheses, not claims from customer interviews. Success means
a reviewer can change the budget, see which gaps remain, receive stock and
see the next recommendation change. They should also be able to reproduce a
credit sale and a partial repayment without counting that payment as new sales.

# 2 · Plan

1. Specify money, sale, repayment, stock and purchasing rules in pure tests.
2. Build a browser ledger using a fictional catalogue and generated history.
3. Derive rolling revenue, gross profit, expenses, operating profit, receivables
   and demand from the ledger. Make the suggested basket explainable.
4. Add checkout, invoice printing, customer collections, expenses and CSV.
5. Exercise desktop and narrow screens, review risks and record findings.
6. Publish the static application and automate tests on pushes and pull requests.

## Constraints

One browser profile, one currency, one operator at a time. No network data
service or payment processing. Use whole units. A seven-day moving average
estimates demand. Recommend a seven-day supply by prioritising shortest cover
then unit margin. Skip unaffordable units and show remaining gaps. The greedy
rule is a suggestion, not an optimal purchasing strategy.

All figures use synthetic data. No source, configuration or fixtures imported
from another application. The retail domain is inspired by prior workshop work.
