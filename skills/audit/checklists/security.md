# Security

Applies to every project. Before launch, also run the built-in `/security-review`. This list covers what AI-built apps most often get wrong.

### SEC-01 | critical | all
**No secrets in client code or the repo.** Server-only keys (database service role, payment secret keys, AI API keys, webhook secrets) and passwords (including test-account passwords for production) never appear in front-end code, mobile app bundles, docs, test files, or public env vars (`NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`, `REACT_APP_`, `PUBLIC_`). `.env*` files other than `.env.example` are git-ignored and were never committed.
- Check: search source, docs and tests for key patterns (`sk_live_`, `sk_test_`, `rk_live_`, `sk-ant-`, `sk-proj-`, `service_role`, `-----BEGIN`, `AIza`, `ghp_`, `xoxb-`) and for `password` assignments; list every public env var and what it holds; check `.gitignore`; `git log --all --oneline -- "*.env*"` for past commits; run `gitleaks detect` if it's installed.

### SEC-02 | critical | database
**Every table or collection has access rules.** Nothing is readable or writable by anonymous or other users unless that's intended and written down. Supabase: RLS on, with policies, for every table. Firebase: no `allow read, write: if true`. Otherwise the database is reachable only from the server.
- Check: migrations/SQL for `enable row level security` and policies on every table; `firestore.rules` / `database.rules.json`; a service-role key used in client code bypasses RLS entirely (FAIL).

### SEC-03 | critical | uploads
**User files live in private storage.** Buckets that hold user uploads are not public; files are served through short-lived signed URLs or an endpoint that checks access. File type and size are validated on the server.
- Check: bucket settings (`public: true`, S3 bucket policy or ACL, `storage.rules`); how file URLs are generated; validation in the upload handler.

### SEC-04 | critical | accounts
**Authorization is checked on the server for every request that touches user data.** Every API route, server action and RPC confirms the session and that the record belongs to (or is shared with) that user. Hiding a button in the UI doesn't count.
- Check: every route/action that takes an ID: is there an ownership check (e.g. `.eq('user_id', user.id)`) or an RLS policy that applies? Server code using a service-role key must check ownership itself. Admin routes check the role on the server.

### SEC-05 | high | accounts
**Auth endpoints are protected against abuse.** Login, signup, password reset and OTP/magic-link endpoints are rate-limited; reset tokens expire and work once. A managed auth provider covers most of this; confirm it's configured.
- Check: rate-limit middleware or auth provider settings; token expiry in any custom auth code.

### SEC-06 | high | ai, payments, email, messaging
**Anything that costs money per call is protected.** Endpoints that call AI models, send email, SMS or WhatsApp messages, or create charges require a logged-in user (or bot protection such as Turnstile on public forms), have a per-user rate limit or quota, and cap input size.
- Check: auth plus rate limit on each such route; a maximum input length; bot protection on public forms (contact, waitlist).

### SEC-07 | high | payments
**Payment webhooks are verified and idempotent.** The handler verifies the provider's signature with the webhook secret and ignores events it has already processed.
- Check: Stripe `webhooks.constructEvent` / `constructEventAsync` with the signing secret (or the provider's equivalent); event-ID dedupe or idempotent writes.

### SEC-08 | high | all
**Input is validated on the server and queries are parameterized.** Request bodies are validated with a schema (e.g. zod); no SQL built by string concatenation; user content is never rendered as raw HTML.
- Check: raw SQL built with template strings or `+`; `dangerouslySetInnerHTML`, `v-html` or `innerHTML` with user data; `eval`; routes that use `req.json()` without validation.

### SEC-09 | medium | all
**No known high or critical vulnerabilities in dependencies.**
- Check: `npm audit --omit=dev` (or `pnpm audit --prod`, `yarn npm audit`, `pip-audit`); list each high/critical with the version that fixes it.

### SEC-10 | medium | web
**Security headers and cookies are set.** HTTPS everywhere with HSTS; a Content-Security-Policy (even a basic one); clickjacking protection (`frame-ancestors` or `X-Frame-Options`); session cookies are `HttpOnly`, `Secure` and `SameSite`.
- Check: header config (`next.config`, middleware, `vercel.json`, `netlify.toml`, `_headers`); cookie options in auth code.

### SEC-11 | medium | all
**Errors and logs don't leak.** Error responses show a generic message, never stack traces, SQL, or data belonging to other users; logs never contain passwords, tokens, full card numbers, or prompts full of personal data.
- Check: global error handlers; what API routes return on failure; `console.log` of request bodies or headers.

### SEC-12 | medium | accounts
**Sessions end properly.** Sessions and tokens expire; logout invalidates them on the server; a password change signs out other sessions.
- Check: auth provider settings or custom session code.

### SEC-13 | low | web
**CORS allows only your own origins.** No `Access-Control-Allow-Origin: *` on endpoints that use cookies or return user data.
- Check: CORS config or middleware.

### SEC-14 | high | all
**Environments are separated.** Development and preview deployments use different databases and API keys from production; test data never goes to the production database.
- Check: env files and hosting settings per environment; a preview deployment pointing at the production database is a FAIL.
