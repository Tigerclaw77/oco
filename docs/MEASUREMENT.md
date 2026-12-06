# Launch measurement and referral checks

Status: production measurement procedures. The observed launch baseline is in [PRODUCTION-2026-12-06.md](PRODUCTION-2026-12-06.md). Sitemap processing and AI citation observations do not establish indexed pages, referral purchases, or revenue.

## Referral attribution

The homepage's disclosed Honest Lenses referral uses only `utm_source=ordercontactsonline&utm_medium=referral`. No prescription values, box estimates, identifiers, or account information are sent from OCO. The existing Honest Lenses `www` to apex redirect was checked on December 6, 2026 and preserved both UTM parameters in its `Location` header.

Honest Lenses PR #29 reached canonical production READY at `53927907364a1b1a5821faf5a23e523374244e7f` on December 6, 2026. Its client analytics retains `landing_utm_source` and `landing_utm_medium` for the session. Its `order_captured` event records `traffic_channel`, `ai_referral_source`, and an FSA-specific `campaign_source`; it does **not** carry the OCO UTM source or exact landing URL. Thus OCO-sourced landing and checkout-funnel aggregates can be measured where consent and event delivery permit, but the current capture event cannot prove an OCO-specific purchase or revenue total. Even a natural captured purchase establishes event ingestion, not OCO-level attribution. The legacy capture path is active; Commerce V2 remains disabled.

After launch, inspect naturally occurring Honest Lenses landing and funnel events for `landing_utm_source=ordercontactsonline` and `landing_utm_medium=referral`. Report aggregate counts and dates, not individual journeys, raw referrers, query strings, or prescription details. Document the attribution window and consent-related gaps. Do not create a live transaction or synthetic production event to validate purchases. The capture event is best effort and has no durable analytics retry queue, so missing events must not be read as zero sales. OCO itself needs no analytics script or cookie for this referral path.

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
