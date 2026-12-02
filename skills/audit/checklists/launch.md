# Launch

Run before launching and before big releases, together with security.md (no open critical or high items) and the built-in `/security-review`. Mobile apps also need launch-mobile.md.

### LCH-01 | critical | payments
**Production uses live payment settings.** Live API keys, the live webhook signing secret, and webhook endpoints registered in live mode; test keys exist only in development. One real purchase and refund have been made in production.
- Check: which keys each environment uses (`sk_live_` vs `sk_test_`; hosting env settings are MANUAL); webhook config; the live purchase test is MANUAL.

### LCH-02 | critical | database
**Backups exist and a restore has been tested.** Automatic backups (or point-in-time recovery) are on, and a backup has been restored into a scratch database at least once. Record the date and how long it took.
- Check: MANUAL: the provider's backup settings and the date of the restore test.

### LCH-03 | critical | ai, payments, email, messaging
**Spending is capped or alarmed on every paid service.** Each provider (AI, cloud, email, SMS or WhatsApp, maps) has a hard spend limit where one exists and a budget alert where it doesn't; many providers only alert and keep charging. AI credit balance has a low-balance alert.
- Check: MANUAL for each provider in the Data inventory.

### LCH-04 | high | all
**A kill switch exists.** A feature flag, remote-config value or env var can turn off costly or risky features (AI, signups, uploads, payments) without a new deploy, and flipping it has been tested.
- Check: feature flag or remote config around those features.

### LCH-05 | high | all
**Crashes and errors reach you.** Error reporting (e.g. Sentry) is wired into both front end and back end, source maps are uploaded, and alerts go somewhere you actually watch.
- Check: SDK setup in both places; source map upload in the build; alert routing is MANUAL.

### LCH-06 | high | web
**Uptime is monitored.** An external monitor checks the site and a health endpoint every few minutes and alerts you.
- Check: a health route exists; the monitor itself is MANUAL.

### LCH-07 | high | email
**Email is authenticated and comes from your domain.** SPF, DKIM and DMARC (at least `p=none` with reports) are set up for the sending domain; mail goes through a provider (Resend, Postmark, SES or similar); support and no-reply addresses use your own domain, not a personal Gmail. Gmail, Yahoo and Microsoft reject bulk mail that fails these checks.
- Check: sender config in code; DNS is MANUAL (or `nslookup -type=txt <domain>` and `nslookup -type=txt _dmarc.<domain>`).

### LCH-08 | high | public-signup
**Signup works for a stranger.** Signup, email verification, password reset and login tested end to end with a brand-new Gmail address, on a computer and a phone; the emails land in the inbox, not spam.
- Check: MANUAL (record the date).

### LCH-09 | high | web, mobile
**Key flows pass an end-to-end run.** Signup, the core action, payment and cancellation (whichever apply) work in a real browser or device with no console errors, using playwright-cli or Playwright tests if they're available.
- Check: e2e test files or a playwright-cli session; otherwise MANUAL.

### LCH-10 | medium | external-users
**Real people have tried it.** A beta with users outside your circle (TestFlight, Play internal testing or an invite list); feedback triaged; known issues written down.
- Check: MANUAL.

### LCH-11 | medium | all
**You can roll back in minutes.** You know how to redeploy the previous version (e.g. the host's instant rollback), and database migrations are backwards compatible or reversible.
- Check: migration files; the rollback procedure is MANUAL.

### LCH-12 | medium | web
**Domain and HTTPS are solid.** Custom domain on HTTPS, one redirect between `www` and the bare domain, domain auto-renew on, DNS records written down.
- Check: MANUAL, or the hosting and redirect config.

### LCH-13 | medium | external-users
**Legal and support links are live.** Privacy policy, terms, refund policy (if paid) and a support contact are linked from the footer or app settings and from the store listings.
- Check: links in the footer and settings; see LEG-01, LEG-03 and LEG-12.
