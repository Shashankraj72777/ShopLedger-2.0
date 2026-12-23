# Review notes · 23 December 2026

Codex performed a self-review and browser checks. No independent reviewer or external review service was used.

| Finding | Response | Verification |
| --- | --- | --- |
| Receiving a delivery updated stock but lost the unspent budget after reload. | Store the remainder in the same snapshot as the delivery. | Commit 1c1e0ba had 13 passing and one failing test. The expected 1,000 paise was undefined. After 584438e all 14 passed. |
| A shopkeeper could not identify received items after the dialog closed. | The inventory view lists deliveries with quantities, source and cost. | Browser check confirms three units of sunflower oil and ₹98 left from ₹500. |
| The first browser assertion for deliveries read the previous page. | Wait until the requested navigation tab becomes current. | Repeated the browser scenario twice without failure. |
| Changed prices can distort historical bills. | Each sale retains unit prices, costs, tax rates and discount. Reconciliation works against those saved inputs. | A test changes the catalogue price, then corrupts a receipt total to exercise discrepancy detection. |
| An old tab can overwrite a newer change. | Compare the persisted snapshot before saving. Ignore stale writes and ask for a reload. | This is a best-effort check, not a transactional lock. Use one tab at a time. |
| Expense labels could be interpreted as markup. | Escape labels when building the table. The sales CSV has fixed columns and no free text. | Chrome verifies a label with angle brackets renders literally. |

## Limits

The test basket and catalogue use illustrative rates and fixed costs. Estimates ignore seasonality, stockouts, lead times and supplier minimums. Synthetic historical sales drive the forecast. Today's opening stock is a separate fixture. This is a planning simulator, not an audited inventory ledger, payment processor or tax filing system.

Only use fictional records. Browser storage can be cleared or modified, and it shares an origin with other pages served by the same GitHub Pages account. No server sync or access control is provided. A reset affects only this application's storage key.
