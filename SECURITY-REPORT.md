# The Glossy Chain | Pre-delivery verification

17 December 2026 · Local release candidate · No public deployment or real email sent

**Release decision** — Ready for staging. Complete the live checks in README.md before client sign-off.

## Results

| Check | Observed result |
|---|---|
| Concurrent users | 50 simulated signed-in sessions, 170 successful HTTP requests, 0 unexpected errors |
| Workload | Each session listed products, fetched its profile and read its own orders. Ten also ordered one unit each of the same item and tracked it. |
| Final local timing | 457 ms for the batch, 39 ms median request, 375 ms p95. Earlier run had 561 ms p95. |
| Inventory | 25 units became 15 after ten unique checkouts. One rejection returned stock to 16. Repeating it returned 409 and left stock unchanged. |
| Role enforcement | Unauthenticated order administration returned 401. Customer access to admin orders, inventory, product creation, uploads and status updates returned 403. |
| Password management | Both roles changed passwords. Re-running owner setup preserved the change. Expired and replayed links failed. Valid resets succeeded. Old sessions were rejected after change, reset and logout. |
| Rate limit | The seventh incomplete login request for one synthetic identity returned 429. No passwords were guessed. |
| Browser | Chromium at 390 × 850 with the local API and database completed admin login, customer registration, password changes and both recovery request forms. Email provider responses were simulated. |
| Dependencies | Initial npm audit flagged Vite, Mongoose and the MongoDB driver as critical. After updating to Vite 6.4.6, Mongoose 9.13.6 and driver 7.9.1, both npm audits reported zero known vulnerabilities. Production frontend build and two unit tests passed. |
| Credentials | Pattern checks covered the supplied code archive, release archive and built browser files. Original server example matches were placeholders. The new template has empty secret fields. No obvious live credential identified. |

## Scope and residual risks

The test used a temporary MongoDB 7.0.24 replica set and real API routes on loopback. Sessions were established before timing. This short workload excludes network latency, hosting cold starts, 50 simultaneous logins, external image uploads, production email and sustained traffic. It cannot establish hosted capacity. Password reset tests intercepted delivery locally. No customer data, account credentials, external sites or production systems were tested.

- Passwords are bcrypt-hashed. Recovery uses 32 random bytes, stores only the digest, expires after 15 minutes and consumes a valid token atomically. Login limits allow six failed requests per account and twenty per IP per 15 minutes. Reset requests allow three per account and ten per IP per 15 minutes. Monitor false positives on shared networks.
- Limits use per-process memory. Restarts clear counters. Use shared counters or gateway enforcement before scaling to multiple instances. Test the real proxy path and email delivery. Review security alerts and logs regularly.
- Admin sessions last up to two hours, customer sessions up to 24 hours. Logout revokes all sessions for that role and account once the server processes it. Session storage is accessible to page scripts. Strictly limit scripts and consider an HttpOnly cookie design with CSRF controls for a future same-site deployment. No in-app MFA is included. Enable MFA for the owner mailbox, hosting and service accounts.
- Guest tracking still accepts legacy order numbers plus the phone. It returns only basic progress, payment state, date and order number. New numbers use random identifiers. Consider a separate tracking secret if more personal information is added.
- The scan cannot check Git history, provider dashboards, old deployments, logs or private environment settings. Rotate any credentials that were ever shared or committed. Review backups and test recovery before cutover. No security review guarantees absence of vulnerabilities.

## Reproduce

Use npm ci in each folder. Run npm test and npm run handoff in server, npm run build in client and npm audit in both. The integration check uses only synthetic accounts and temporary data. Run staging checks with the client's authorized configuration separately.
