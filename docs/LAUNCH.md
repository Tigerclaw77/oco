# OrderContactsOnline launch runbook

Status: historical prelaunch plan. The owner selected the existing Vercel Pro project and authorized production deployment on December 6, 2026. PR #1 and the search verification follow-ups are merged. The current production record and rollback path are in [PRODUCTION-2026-12-06.md](PRODUCTION-2026-12-06.md). The Netlify and Cloudflare steps below are superseded and must not be used for this launch.

## Current state, checked December 6, 2026

- Source: `Tigerclaw77/oco`, production branch `main` at `7f8ee83`; MVP review branch `codex/consumer-mvp`.
- Vercel project: `oco`, project ID `prj_r1jy60IjmbdsiVcUY4mGEnz7Rp3H`, team `tigerclaw77s-projects`, **Pro** plan. Its one recorded production deployment uses `7f8ee83`. The custom apex and `www` domains are verified there.
- The live site serves the old landing page. `/robots.txt`, `/sitemap.xml`, and new guide routes return 404.
- Authoritative DNS: GoDaddy nameservers `ns53.domaincontrol.com` and `ns54.domaincontrol.com`. Public apex A record: `216.198.79.1`. Public `www` CNAME: `3f28d58be1398676.vercel-dns-017.com`. Public MX records: `smtp.secureserver.net` priority 0 and `mailstore1.secureserver.net` priority 10.
- Public DNS cannot reveal the complete zone. Preserve a full GoDaddy zone export, including TXT, SRV, CAA, validation, and all subdomain records, before any nameserver migration.

## Hosting decision

**Recommended first launch: Netlify Free**, subject to account availability and approval. Its published Free tier permits commercial projects and has a hard monthly credit limit. It supports external DNS: only the apex A record and `www` CNAME need to change at GoDaddy. GoDaddy stays authoritative, so existing mail and other records remain in place. The static build needs no functions or paid services. Build command: `npm run build`; output directory: `dist`. The `_headers` and `404.html` files are copied into the build.

**Cloudflare Pages Free** also supports the static build and free static requests. Build command and output are the same. It can use `www` through a CNAME while DNS remains at GoDaddy. Serving the apex on Pages requires moving authoritative nameservers to Cloudflare; that must wait for a full zone inventory and a separate DNS migration review because the domain has mail MX records. Using Pages for `www` while leaving the apex on Vercel is not a complete exit from Vercel hosting.

**Vercel** is already Pro. Its commercial use is compatible with Pro, but the team has a $20/month base price before other usage. OCO has no server-side services, so its incremental static hosting cost may be small; moving OCO alone does not cancel the team's Pro subscription or save its base fee.

## Pre-cutover gates

1. Approve this PR after checking calculator examples, medical and FSA/HSA wording, and the Honest Lenses commercial disclosure.
2. Confirm the Free host account, exact project name and default preview URL, deployment limit, and expected traffic against its free usage cap.
3. Export all GoDaddy DNS records and capture the existing A and CNAME values plus registrar forwarding, DNSSEC, certificate, mail, and validation settings. Verify unrelated services with the domain owner. Do not change nameservers for the recommended Netlify path.
4. Keep the existing Vercel deployment and DNS records intact during preview testing. Do not publish the custom domain yet.
5. Build from the approved commit. Run `npm ci`, `npm test`, `npm run build`, `npm audit --audit-level=low`, and browser checks against the preview URL. Verify all six sitemap URLs, `robots.txt`, canonical URLs, JSON-LD, security headers, 404 status, mobile layout, calculator, and referral destination.

## Staging preview

1. Sign in to a Netlify Free account. Confirm the project is on **Free** (300 credits/month, hard stop, no auto recharge) before creating the project. Do not add a payment method or select a paid plan.
2. Create a project without connecting the production domain. For a manual draft deploy, run `npm ci`, `npm run build:staging`, then `npx --yes netlify-cli deploy --dir=dist` after linking the CLI to the new project. Do **not** use `--prod`.
3. Inspect the returned draft URL. Verify `X-Robots-Tag: noindex, nofollow` on HTML responses and `User-agent: *` / `Disallow: /` in `/robots.txt`. The staging build changes only `dist/`; `npm run build` restores the indexable production artifact.
4. Check all pages and calculators at the draft URL in mobile and desktop browsers. Check headers, canonical URLs, JSON-LD, sitemap, redirects, 404, and the Honest Lenses referral destination. A canonical URL pointing to the future public domain is expected on staging; the noindex response is the indexing control.
5. Keep the draft URL separate from the eventual production `.netlify.app` URL. Netlify's automatic noindex header does not cover the newest branch deploy, so do not rely on that behavior alone.

## Netlify Free production cutover (requires approval)

1. Create a production artifact from the approved GitHub commit using `npm run build` and `dist`. Do not merge PR #1 while Vercel deploys `main` automatically. First inspect the Netlify default URL, certificates, security headers, 404 response, and all routes.
2. Add both `www.ordercontactsonline.com` and `ordercontactsonline.com` to the project. Set `www` as primary so the apex redirects to the canonical host. Wait until Netlify reports custom-domain and TLS readiness before changing traffic.
3. At GoDaddy, change only the existing apex A and `www` CNAME to the targets Netlify shows for this project. As of the cited Netlify documentation, the standard-network apex fallback A target is `75.2.60.5` and `www` points to `{site-name}.netlify.app`; confirm current targets in the project before applying. Leave NS, MX, TXT, SRV, and all other records untouched.
4. Confirm the apex redirects to `https://www.ordercontactsonline.com/`; check TLS, `/robots.txt`, `/sitemap.xml`, every page, structured data, referral link, and a mobile calculation from multiple resolvers. Monitor for at least 48 hours. Only then consider detaching OCO from Vercel, separately approved.

## Cloudflare Pages alternative (requires separate DNS approval)

1. Create and test a Pages Free preview using `npm run build` and `dist`. Check all routes, `_headers`, 404, TLS, and canonical URLs.
2. Export and reproduce the complete GoDaddy zone in Cloudflare, including mail, verification, DNSSEC, and unrelated service records. Compare every record before changing registrar nameservers.
3. Add both custom domains and establish the `www` canonical redirect. Change the registrar nameservers only after the record comparison and explicit approval. Verify mail and every unrelated service after propagation.

## Rollback

- **Netlify path:** keep the old Vercel deployment and domain assignments live during validation. If the new site fails, restore the snapshotted GoDaddy apex A and `www` CNAME values. Recheck TLS, the old homepage, and mail. DNS caches may delay global recovery; do not remove the prior deployment until the new site has stabilized.
- **Cloudflare nameserver path:** restore the original GoDaddy nameservers `ns53.domaincontrol.com` and `ns54.domaincontrol.com` if the migrated zone is faulty, with the original GoDaddy zone still intact. Verify mail and all services during propagation. Nameserver rollback is slower and riskier than restoring two records.
- **Content-only failure after cutover:** redeploy the last known-good static commit on the new host, keeping DNS unchanged.

## Cost and maintenance

- Netlify Free or Cloudflare Pages Free: $0/month for hosting while within their free limits; domain renewal remains separate.
- Current Vercel team: Pro, $20/month base for one paid member, plus any usage outside included credits. This team hosts other projects; moving OCO does not itself remove that cost.
- No database, API, account system, or paid analytics is required. Review IRS/FDA/FTC source links and benefit-plan wording periodically; monitor free-tier usage and production availability.

## Provider references

- Netlify Free commercial use: https://www.netlify.com/blog/introducing-netlify-free-plan/
- Netlify Free limits: https://www.netlify.com/pricing/
- Netlify external DNS: https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/
- Cloudflare Pages static pricing: https://developers.cloudflare.com/pages/functions/pricing/
- Cloudflare Pages custom domains: https://developers.cloudflare.com/pages/configuration/custom-domains/
- Cloudflare Pages headers: https://developers.cloudflare.com/pages/configuration/headers/
- Vercel plans: https://vercel.com/pricing
