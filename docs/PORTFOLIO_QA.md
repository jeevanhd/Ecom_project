# EcoMart: portfolio QA review

**Baseline:** [`main` at `bfc39437`](https://github.com/jeevanhd/Ecom_project/tree/bfc39437e9305ac0a1be635448d00e972a1c9af8), after the storefront refresh. Use **EcoMart** in portfolio material rather than the previous InvoPro name. This is a QA report, not a set of code changes.

**Verdict:** Keep this as a full-stack résumé project. The credentials-free demo worked at desktop and mobile widths, and the MongoDB checkout really ran against a replica set. Prioritize protecting inventory correctness and making the checks repeatable before calling the API production-ready.

## What was checked

| Surface | Evidence |
| --- | --- |
| Build and lint | Fresh lockfile installs with lifecycle scripts disabled in a disposable checkout. Frontend ESLint and production Vite build passed on Node 24; Express app imported and started. |
| UI | Built demo in Chromium at 390px and 1440px: six products displayed; search, category filtering, empty/reset state, price sort, details, add, quantity adjustment, review, checkout and persisted order passed. Bag cleared and order remained after reload. No uncaught page errors or horizontal overflow on the pages measured. |
| API and database | Disposable MongoDB 7.0.26 single-node replica set, local Express, two synthetic customer accounts. Signup, sign-in, saved address, catalogue, bag update, two-line COD checkout, history and cancellation passed. Verified stock decrement and exact restoration, with no second restoration on repeat cancellation. A competing normal checkout changed available stock; the stale order returned 409, retained its bag, did not create an order and left the other product's inventory unchanged. |
| Deployment and integrations | Reviewed Dockerfiles, Compose, NGINX route fallback and health source. No container image, hosted URL, real customer records, Cloudinary upload, payment service or cross-browser/screen-reader compliance was verified. Browser demo used no external calls. No automated application test scripts or tracked GitHub Actions workflows on the reviewed commit. |

## Findings and acceptance checks

### P1 · Inventory edits can overwrite newer stock (source-confirmed; parallel admin case not run)

The product editor initializes quantity from the read-time product and always includes the input in its save form. The update writes it as an absolute value, even for a description change. Checkout independently decrements it in a transaction. A stale admin form can therefore restore inventory that was already sold; the transaction protects checkout, not a later stale administration write. Evidence: [product form, field defaults and save](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Frontend/src/Pages/ProductEntryPage.jsx#L22-L55), [product save](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Backend/src/Controllers/product.controller.js#L41-L56), [checkout decrement](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Backend/src/Controllers/order.controller.js#L29-L44).

**Change:** Separate metadata edits from stock adjustments. Use atomic deltas for adjustments or reject stale absolute edits via a version check that also changes on purchase/cancellation. **Accept:** Selling a unit between opening and saving a title-only edit leaves the decreased stock intact. An outdated absolute stock edit prompts a refresh rather than silently overwriting it.

### P1 · Protect checkout with regression tests and CI (confirmed gap)

The project has frontend lint/build, no checked-in application test runner or workflow, and a human-operated [verification checklist](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/readme.md#L59-L61). The most valuable behavior, including stock rollback, spans multiple MongoDB documents, so mocking all database calls alone is not sufficient. See the [checkout transaction and cancellation implementation](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Backend/src/Controllers/order.controller.js#L20-L89).

**Change:** Add a CI job with a disposable Mongo replica set and a small browser demo test. **Accept:** A fresh PR runs frontend lint/build, demo checkout with reload, and integration cases for stale stock/price, multi-line rollback, inventory restoration exactly once and two customers competing for the last unit.

### P2 · Recover cleanly from changed checkout or an ambiguous response (source-confirmed)

The confirmation screen retains its original cart snapshot after a conflict and just reenables Place order. It also discards the successful response's order ID. Going back and refreshing handles a normal conflict, but there is no guided reconciliation if the request commits and its response is lost. Evidence: [frontend checkout](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Frontend/src/Pages/OrdersConformationPage.jsx#L16-L59), [order creation response](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Backend/src/Controllers/order.controller.js#L41-L49).

**Change:** On a 409 show a clear Refresh and review action instead of allowing a one-click retry of stale data. For ambiguous outcomes retain a per-checkout idempotency identifier and reconcile against order history or the resulting order. **Accept:** Updated price/stock cannot be submitted until reviewed; retrying a checkout after a simulated lost response recovers the same order and never creates a second one.

### P2 · Separate API connectivity from checkout readiness (source-confirmed; Compose not run)

API `/health` checks Mongoose connection state only. A connected database is not proof that it supports transactions, which checkout requires. Compose publishes a fixed local API URL and CORS origin and uses startup order, not a health-based dependency. Evidence: [readiness route](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Backend/src/app.js#L7-L13), [local Compose](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/docker-compose.yml#L1-L31), [documented replica-set requirement](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/readme.md#L21-L49).

**Change:** Preserve simple liveness, fail startup or report unready if the configured database does not support checkout transactions, and make a documented one-command replica-backed demo or clearly define an external DB mode. **Accept:** Compose using a disposable replica set becomes ready when checkout can write; misconfigured or unavailable databases are reported clearly before users see a generic checkout error. Local and hosted builds use explicit origins.

### P2 · Old orders need an explicit cancellation policy (source-confirmed; no legacy records accessed)

History supports documents with a single old-style product reference, but the cancellation code only restores inventory for the new `items` array. Historic orders do not necessarily have sufficient data to safely infer what to restore. Evidence: [history fallback and cancellation](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Backend/src/Controllers/order.controller.js#L53-L87) and [two schema shapes](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Backend/src/Model/order.model.js#L10-L27).

**Change:** Migrate only where reliable historical quantities and inventory semantics exist; otherwise show the record but disable automated cancellation and document the policy. **Accept:** Both old and new fixture shapes show a clear history state; automated cancellation either restores verified stock or stops with an explicit reason.

### P2 · Remove vendored dependencies and make catalogue seeding safe by default (repository inspection)

The baseline tracks 1,722 files under `Backend/node_modules` despite the root ignore rule. A lockfile install in the disposable checkout re-created that tree, leaving changes to tracked dependency files. The seed command appends sample products each run, and the separate clear command is not scoped to sample records. Evidence: [ignore rules](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/.gitignore#L1-L15), [backend scripts](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Backend/package.json#L5-L11) and [seed/clear operations](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Backend/addSampleProducts.js#L105-L163).

**Change:** Untrack dependencies without rewriting history; keep the lockfiles; give fixtures stable identifiers and separate seeding from any explicitly protected cleanup. **Accept:** Clean `npm ci` leaves no tracked changes, running the seed twice leaves the same catalogue, and sample cleanup cannot remove ordinary products.

### P3 · Make product and order lists bounded before scaling (improvement, no load test)

The catalogue loads all records into the browser and filters/sorts them there; order history also returns all rows for the account. Fine for the six-item demo, not verified for a larger fixture. Evidence: [catalogue API](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Backend/src/Controllers/product.controller.js#L5-L10), [client filtering](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Frontend/src/Pages/HomePage.jsx#L14-L33), [order history query](https://github.com/jeevanhd/Ecom_project/blob/bfc39437e9305ac0a1be635448d00e972a1c9af8/Backend/src/Controllers/order.controller.js#L65-L71).

**Change:** Keep demo local, give API mode bounded lists with stable sort and server-side filters, and make filters URL-backed for revisit/share. **Accept:** A larger seed keeps responses within the documented per-page cap; products or orders do not duplicate or disappear across page boundaries.

## Résumé positioning

> Built EcoMart, a React/Express storefront with an account-free demo and MongoDB transactional checkout that updates inventory, records orders and clears purchased cart items atomically.

The strongest walkthrough is showing why a stale review cannot partially place an order. Keep the scope honest: cash on delivery, not online payments; no production usage or performance metrics were verified.
