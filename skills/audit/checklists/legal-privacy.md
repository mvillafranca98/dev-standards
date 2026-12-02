# Legal and privacy

A checklist, not legal advice. Facts verified 2026-09-24; laws change, so re-check every 6 months. Generate policy text with a tool (e.g. Termly or iubenda) and talk to a lawyer once you have revenue. The audit's most useful job here: make sure the policy matches what the code actually does.

AI rules are in ai-features.md, health data in health-data.md, app-store rules in launch-mobile.md.

**Where your users are matters.** Most laws cited here are US, EU or UK law. For a product that only serves other countries, every item is still good practice, but the audit should say "best practice here, not a legal requirement" instead of calling it a violation. Honduras (verified 2026-09-24): there's no general data-protection law yet (bills were pending in 2026). The constitution protects privacy (Article 76) and gives everyone a habeas data right (Article 182) to access, correct and delete data held about them, quickly and at no cost. The Penal Code punishes accessing someone's personal data without consent and revealing professional secrets (Articles 272, 274 and 276).

### LEG-01 | critical | external-users
**A privacy policy is published and linked wherever users need it.** That means the site footer, the signup screen, the app's settings and the store listings. It says what personal data is collected and why, how long it's kept, every third party that receives it, and how users can access and delete their data.
- Check: the policy page/route and the links to it; compare its contents with the Data inventory in docs/STANDARDS.md.

### LEG-02 | critical | external-users
**The privacy policy matches the code.** Every service in the Data inventory (analytics, crash reporting, ads, auth, payments, email, AI, storage, hosting) appears in the policy with the data it receives; nothing is sent to a service the policy doesn't mention.
- Check: build the inventory from SDKs in `package.json`/Podfile/Gradle/pubspec, server-side API calls and env vars; compare with the policy text. Any service missing from the policy is a FAIL.

### LEG-03 | high | external-users
**Terms of service are published and accepted.** They're linked next to the privacy policy, and users agree to them at signup (with accounts) or checkout (with payments).
- Check: terms page, links, and agreement wording at signup or checkout.

### LEG-04 | critical | public-signup
**Users can delete their account, and deletion really deletes.** Deleting an account removes the user's data and uploaded files, including copies held by third-party services (email lists, analytics profiles, and AI provider logs where possible), within a stated time. Apple and Google Play require this in the app (see MOB-01).
- Check: follow the delete flow end to end: which tables, buckets and third-party APIs get cleaned up. Soft-delete with no purge job is PARTIAL.

### LEG-05 | medium | public-signup + eu
**Users can export their data.** GDPR gives them access and portability rights: offer a button, or an email process described in the privacy policy.
- Check: export feature, or the documented process.

### LEG-06 | high | web + eu
**Non-essential cookies wait for consent.** Analytics, ads and tracking scripts load only after EU/UK visitors opt in (or the analytics is cookieless). Rejecting is as easy as accepting.
- Check: analytics/ads scripts and whether they're gated by a consent state.

### LEG-07 | critical | public-pages, external-users
**No fake reviews, testimonials or social proof.** Testimonials, ratings, user counts, "as seen in" logos and statistics are real and verifiable; placeholders are obviously placeholders; reviews aren't bought or rewarded for being positive. The US FTC rule on fake reviews (16 CFR 465, in force since Oct 21, 2024) also covers AI-generated reviews, with penalties up to $53,088 per violation.
- Check: testimonial, logo and stat components and where their data comes from. Hard-coded names, quotes and numbers are a FAIL until the user confirms they're real.

### LEG-08 | critical | subscriptions
**Subscription terms are clear before payment, and consent is explicit.** Price, billing frequency, that it renews automatically, and how to cancel appear next to the purchase button; the user actively agrees (no pre-ticked box); consent records are kept (California: at least 3 years). Required by the federal ROSCA law and California's automatic renewal law.
- Check: paywall/checkout wording; how consent is captured and stored.

### LEG-09 | critical | subscriptions
**Cancelling is as easy as signing up.** Users who subscribed online can cancel online from a clearly visible link or button, without calling or chatting; a retention offer may appear only next to a working cancel option. The federal FTC click-to-cancel rule was struck down in July 2025 and nothing has replaced it yet, but California's law (since July 1, 2025) and ROSCA still require this. Store subscriptions are cancelled in the App Store or Google Play: link there.
- Check: the cancel path in settings/billing (a Stripe customer portal counts); compare its steps with signup.

### LEG-10 | high | subscriptions
**Renewal reminders go out.** California requires an annual reminder (product, price, frequency, how to cancel), notice 3 to 21 days before a free trial longer than 31 days ends, and notice 7 to 30 days before a price change. Simplest: send renewal reminders to every subscriber.
- Check: scheduled email jobs or provider settings (e.g. Stripe's upcoming-renewal emails) and what they say.

### LEG-11 | high | public-signup
**The minimum age is decided and enforced.** The terms state the minimum age, and signup asks for a birth date or age confirmation. Users under 13 are blocked unless you comply with COPPA (verifiable parental consent).
- Check: age question or gate at signup; the minimum age in the terms; the target audience in docs/SPEC.md.

### LEG-12 | medium | payments
**A refund policy is published and linked at checkout.** App-store purchases follow the store's refund policy: say so.
- Check: refund page or section, and the link at checkout.

### LEG-13 | high | email, messaging
**Marketing messages follow the rules.** Marketing emails have a working unsubscribe link (plus the one-click unsubscribe header once you send in bulk), your postal address, and honest subject lines (CAN-SPAM; unsubscribes honored within 10 business days); EU/UK recipients opted in first. Marketing by WhatsApp needs the person's opt-in first (WhatsApp's business policy), and US marketing texts need prior written consent (TCPA). Transactional messages (receipts, password resets, order updates) contain no marketing.
- Check: email and message templates, unsubscribe and opt-out handling, and where marketing consent is captured.

### LEG-14 | medium | all
**Everything you ship is licensed for commercial use.** Fonts, icons, images, illustrations, video, music and copied code have licenses that allow your use; nothing (logos, images, text) is copied from a reference site.
- Check: font sources, asset folders, stock sources; a credits or NOTICE file where licenses require one.

### LEG-15 | medium | web + eu
**Accessibility obligations are checked.** Selling to consumers in the EU can bring in the European Accessibility Act (since June 28, 2025) for e-commerce services; microenterprises (fewer than 10 staff and at most €2M turnover) are exempt for services. Meeting WCAG 2.1 AA (FE-03, FE-05) covers most of it either way.
- Check: MANUAL: company size and whether the exemption applies; FE-03 and FE-05 for the technical part.

### LEG-16 | critical | minors
**Users under 18 get extra protection.** Under-13s need verifiable parental consent (COPPA). Minors' data isn't sold or used for targeted ads without the consent the law requires. AI features apply the minor rules in AI-05. Store age ratings match the content.
- Check: parental consent flow if under-13s are allowed; ad and analytics settings for minors; AI-05; store age ratings (MANUAL).

### LEG-17 | critical | scraping
**Collected data respects its sources and the people in it.** Every source's terms allow the use: LinkedIn bans scraping, Google Maps bans bulk downloads and building mailing or telemarketing lists from its data, and OpenStreetMap data needs attribution under its ODbL license. Each contact record keeps its source and the date collected. Personal data about people in the EU or UK needs a lawful basis and a notice to each person within a month (GDPR Article 14). Cold outreach follows CAN-SPAM and EU/UK consent rules, and guessed email addresses make violations worse.
- Check: every scraper, crawler and contact-lookup integration and the site or API it calls; whether each source's terms allow it (MANUAL); where contacts are stored, with source and date; how outreach is sent and how opt-outs are honored.
