# OrderContactsOnline

Static, client-side consumer planning site. No database, login, analytics tracker, or server-side prescription storage.

## Local use

`npm test` runs calculator boundary tests. `npm run build` copies and validates the six static pages in `dist/`. `npm run serve` serves the build at http://localhost:4173. With the server running, `npm run test:browser` runs Chrome interaction, mobile, desktop, and accessibility checks (Chrome is expected at the path in the script).

## Calculation rules

- The default planning period is 365 days; 360 is explicitly a comparison.
- Daily lens count is ceiling(calendar days × worn days per week ÷ 7), a conservative estimate. Actual wear dates can differ.
- Reusable-lens estimates offer 14-day, 28-day, 30-day, and calendar-month intervals. The user must choose the interval stated in their lens instructions; fewer worn days do not extend it.
- Each eye's required boxes are rounded up independently.
- If both eyes use exactly the same prescribed lens and parameters, the optional pooling choice rounds the combined lens count instead.
- Cost uses the purchase price of whole boxes before tax, shipping, rebates, or insurance.
- Reorder dates are estimates based on the earliest eye to run out and a user-selected lead time. Daily wear dates use an average pace.

## Launch notes

The existing GitHub repository is `Tigerclaw77/oco`; the Vercel project is `oco`. Do not merge or deploy this branch without owner approval. Confirm current commercial relationship wording, editorial review of medical and benefits content, final domain routing, and production smoke tests before launch.

See [the launch runbook](docs/LAUNCH.md) for the free-hosting options, DNS safeguards, cutover, and rollback steps.
