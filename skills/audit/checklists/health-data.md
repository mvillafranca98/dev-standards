# Health data

Applies when the project stores or processes health information about people: medical records, symptoms, diagnoses, prescriptions, appointments, lab files, or wellness data linked to a person. It's the most sensitive data most apps hold, so these items come on top of security.md and legal-privacy.md.

A checklist, not legal advice. Facts verified 2026-09-24 against primary sources (eCFR for HIPAA and the FTC rule, Washington RCW 19.373, the GDPR text, FDA guidance pages, the Honduran constitution and penal code). Laws change, so re-check every 6 months.

### HLT-01 | critical | health
**You know which health-data laws apply, and it's written down.** It depends on where patients and providers are, and on whether clinics or consumers use the product.
  - US: HIPAA covers health plans, health care clearinghouses, and health care providers that send health information electronically in standard transactions (such as insurance claims), plus the business associates handling patient data for them. Health apps outside HIPAA still answer to the FTC Act, and the FTC Health Breach Notification Rule covers personal health record apps, meaning ones that draw identifiable health data from more than one source (amended rule in force since July 29, 2024). State consumer-health laws add consent duties: Washington's My Health My Data Act (since March 31, 2024; consent to collect and to share, a signed authorization to sell, and consumers can sue), plus Nevada, Connecticut, Maryland (from April 1, 2026) and Virginia (reproductive and sexual health, from July 1, 2025).
  - EU and UK: health data is special-category data. It needs an Article 9 condition, usually explicit consent or care by a professional bound by secrecy. Large-scale processing, which a platform with many doctors will normally reach, needs a data protection impact assessment (Article 35).
  - Honduras: no general data-protection law yet (bills were pending in 2026). The constitution's habeas data right (Article 182) lets people access, correct and delete data held about them, quickly and at no cost. The Penal Code punishes unauthorized access to personal data and revealing professional secrets, with heavier penalties when health data is involved (Articles 272, 274 and 276).
- Check: MANUAL: the countries served, provider or consumer model, and the conclusion written in the Note column of the health flag in docs/STANDARDS.md.

### HLT-02 | critical | health
**Access follows consent and the care relationship, and revoking it works.** Each record is readable only by the patient and the providers they've authorized; revoking access or ending the relationship takes effect at once on every route, including file downloads, exports, search and AI summaries; staff see only what their role needs.
- Check: the shared authorization check used by routes that return health data; whether consent and revocation fields are actually read; any route that returns health data without that check (AI, export, search, admin).

### HLT-03 | critical | health
**Every vendor that receives health data is under contract and set up for it.** Each service in the Data inventory that sees health data (hosting, database, file storage, AI, email, SMS, error reporting) has a data processing agreement, plus a business associate agreement (BAA) where HIPAA applies; AI providers are set to no training and the shortest retention. Services that won't sign never receive health data. As of September 2026, many vendors offer a BAA only on higher plans: Cloudflare (Enterprise), the Anthropic API (through sales), Sentry (Business and up), Twilio (Security or Enterprise editions); Resend didn't offer one yet.
- Check: Data inventory rows that receive health data; agreements on file (MANUAL); what error-reporting and analytics payloads contain.

### HLT-04 | high | health
**Every access to a health record is logged.** An append-only log records who viewed, changed, exported or shared which record, and when, including reads by staff. It's kept long enough to investigate incidents, and any audit trail the product advertises actually exists. HIPAA requires audit controls (45 CFR 164.312(b)).
- Check: an audit-log table or service and every place it's written; whether reads are logged, not just writes; marketing or UI claims about an audit trail.

### HLT-05 | high | health
**Health data stays out of logs, URLs, analytics and error reports.** No names, diagnoses, notes or file contents in application logs, error-reporting payloads, analytics events, or URLs (paths and query strings); links carrying access tokens expire quickly and stop working after logout.
- Check: logging and error-reporting calls and whether they redact; analytics event properties; URLs with IDs or tokens; token lifetimes and revocation.

### HLT-06 | high | health
**Health data is encrypted and staff logins are strong.** It's encrypted in transit and at rest, including backups and file storage. Every staff and provider account is individual (no shared admin password) and uses two-factor login, and idle sessions time out. HIPAA today requires unique user IDs, authentication, audit controls and a risk analysis, but treats encryption as "addressable" and doesn't yet require two-factor. A January 2025 proposal would make both mandatory; it was still not final in September 2026. Do them anyway.
- Check: encryption settings of the database and storage (MANUAL for managed services); shared credentials; two-factor login for staff and provider roles; session timeouts.

### HLT-07 | high | health
**Retention and deletion match what users are told.** Each kind of health data has a stated retention period; deletion jobs actually remove it from every store (database, private and public buckets, and AI provider logs where possible); records the law requires you to keep are kept, not deleted by accident.
- Check: the retention promised in the privacy policy or UI, compared with the scheduled jobs and the stores each one touches.

### HLT-08 | high | health + ai
**AI on health data is consented to, minimal and reviewed.** Patients agree before their records go to an AI model; prompts carry only the fields needed; AI output is labeled and reviewed by a clinician before anyone relies on it. Features that diagnose or recommend treatment can be regulated medical-device software (the FDA in the US; Honduras's ARSA regulates medical devices). In the US, decision support for clinicians is exempt only if it doesn't analyze images or signals and the clinician can independently review the basis for its recommendation; diagnosis or treatment advice given directly to patients isn't exempt.
- Check: the consent step before AI processing; the fields sent in prompts; labels on AI output and who sees it; whether any AI output reaches patients directly.

### HLT-09 | high | health
**A breach plan exists.** Written steps for a suspected breach: who investigates, how to contain it, and who must be told by when. HIPAA and the FTC rule: tell affected people without unreasonable delay and no later than 60 days after discovery; for 500 or more people, also notify the regulator and the media; smaller breaches go in a yearly log. GDPR: tell the regulator within 72 hours of becoming aware (unless the breach is unlikely to cause risk), and affected people without undue delay when the risk is high.
- Check: MANUAL: the plan and its contacts; whether the access log (HLT-04) could show who was affected.

### HLT-10 | medium | health
**Patients can get a copy of their record.** Self-service export or a documented request process, in a readable format. HIPAA: act within 30 days, extendable once by up to 30 more with a written reason. Honduras: the habeas data right says access must be quick and free.
- Check: an export feature or documented process, and which data it includes.

### HLT-11 | critical | health
**Real patient data never leaves production, and test data never enters it.** Seed and demo scripts can't run against the production database; production data is never copied into development, staging or tests; test accounts in production are marked and removable.
- Check: seed and demo scripts and what they target (e.g. `--remote` flags, production database names); how staging data is created; see SEC-14.
