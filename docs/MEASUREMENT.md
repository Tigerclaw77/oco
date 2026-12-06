# Launch measurement and referral checks

Status: production measurement procedures. The observed launch baseline is in [PRODUCTION-2026-12-06.md](PRODUCTION-2026-12-06.md). Sitemap processing and AI citation observations do not establish indexed pages, referral purchases, or revenue.

## Referral attribution

The homepage's disclosed Honest Lenses referral uses only `utm_source=ordercontactsonline&utm_medium=referral`. No prescription values, box estimates, identifiers, or account information are sent from OCO. The existing Honest Lenses `www` to apex redirect was checked on December 6, 2026 and preserved both UTM parameters in its `Location` header.

Honest Lenses [PR #30](https://github.com/Tigerclaw77/HonestLenses/pull/30) merged as `c6b07d6fafb8515cc2a18293f4c3f51d48ee9c24` and reached canonical Vercel production READY on December 6, 2026. The browser session retains a fixed, allowlisted `referral_source=ordercontactsonline` from the tagged landing. Checkout preserves it on Stripe PaymentIntent metadata; the signed capture webhook emits it on the existing deduplicated `order_captured` event. No customer, order, prescription, or raw URL identifier is added to that event. The legacy capture path is active; Commerce V2 remains disabled. The initial read-only Stripe baseline is in [ATTRIBUTION-BASELINE-2026-12-06.md](ATTRIBUTION-BASELINE-2026-12-06.md).

For each scheduled check, inspect naturally occurring Honest Lenses landing and funnel events for `landing_utm_source=ordercontactsonline` and `landing_utm_medium=referral`; count captured events only when `referral_source=ordercontactsonline`. Use the read-only Stripe report documented in Honest Lenses `docs/oco-referral-purchase-attribution.md` to record captured orders, gross attributed revenue, successful refunds, and refund-adjusted attributed revenue by currency and UTC PaymentIntent-created cohort. Include observation time and whether any refund data was unavailable. Report aggregate counts and dates, not individual journeys, raw referrers, query strings, or prescription details. Keep **attributed** revenue distinct from **incremental** revenue, which requires a counterfactual. Document the session window and consent-related gaps. Do not create a live transaction or synthetic production event to validate purchases. The capture event is best effort and has no durable analytics retry queue, so missing events must not be read as zero sales. OCO itself needs no analytics script or cookie for this referral path.

## Search baseline

1. After the public cutover, confirm the six canonical URLs return 200, apex redirects to `https://www.ordercontactsonline.com/`, the production `robots.txt` allows crawling, the sitemap lists the same six URLs, and production HTML has no `noindex` header or meta tag.
2. In Google Search Console, add a Domain property for `ordercontactsonline.com` if DNS verification is acceptable. Preserve the verification TXT alongside all existing DNS records. Alternatively add the `https://www.ordercontactsonline.com/` URL-prefix property using an approved method. Submit `https://www.ordercontactsonline.com/sitemap.xml`; record submission date, processing errors, indexed pages, impressions, clicks, and queries. Submission does not guarantee indexing.
3. In Bing Webmaster Tools, import the verified Search Console property if the account owner accepts that connection, or verify the site manually. Submit the same sitemap. Record crawl, indexed pages, impressions, clicks, and queries. Avoid adding Clarity or any other tracking product merely to see search performance.
4. Use IndexNow only after the live canonical URLs are reachable. Generate a unique key, place its required key file at the canonical host, verify it returns 200, then notify IndexNow only for new, changed, or deleted URLs. Keep the key file out of staging. A sitemap is sufficient for launch if IndexNow setup would add operational burden.
5. In Slipstream SE2.0, take a dated prelaunch baseline for OCO's target consumer prompts and named competitors only where existing methodology permits. After launch, repeat the same prompts, engine set, geography, and scoring rubric on a fixed schedule. Record citations and responses as observed, without inventing AI visibility or interpreting early zeros as failure. Keep Slipstream reporting aggregate and separate from prescription or order data.

## References

- Google Search Console properties: https://support.google.com/webmasters/answer/34592
- Google sitemap submission: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Bing verification and Search Console import: https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b
- Bing sitemaps: https://www.bing.com/webmasters/help/sitemaps-3b5cf6ed
- IndexNow specification: https://www.indexnow.org/documentation
