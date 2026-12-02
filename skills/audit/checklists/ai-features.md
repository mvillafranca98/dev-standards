# AI features

Applies when the project calls AI models. Facts verified 2026-09-24; this area changes fast, so re-check every 6 months. Rate limits for paid APIs are in SEC-06; provider spend caps are in LCH-03.

### AI-01 | high | ai
**Users know when they're dealing with AI.** The interface says when users are chatting with an AI rather than a person, and AI-generated content is labeled wherever people could mistake it for human-made. The EU AI Act transparency rules (Article 50) apply from Aug 2, 2026.
- Check: labels or disclaimers in the chat UI; labels on generated content.

### AI-02 | high | ai
**AI providers are disclosed and set up for privacy.** The privacy policy names each AI provider, what user data is sent, and whether the provider keeps it or trains on it; provider settings use no-training and the shortest retention available; prompts contain no more personal data than the feature needs.
- Check: AI SDKs and endpoints in the code compared with the policy; which fields go into prompts; provider data settings (MANUAL).

### AI-03 | critical | ai + ios
**iOS apps ask before sending personal data to a third-party AI.** Since Nov 13, 2025, Apple guideline 5.1.2(i) requires disclosing which AI service receives the data and getting the user's explicit permission first.
- Check: a consent screen or dialog before the first AI call that includes personal data; the consent is stored.

### AI-04 | critical | ai-chat
**Free-form chat handles self-harm safely.** When a user mentions suicidal thoughts or self-harm, the AI never gives methods or encouragement, responds supportively, and shows crisis resources (US: call or text 988; local numbers where possible). Built from a system prompt plus a moderation check, and tested with a small set of test prompts kept in the repo.
- Check: system prompt; moderation layer (the provider's moderation API or a classifier); a crisis-response path in code; a test file of red-team prompts.

### AI-05 | critical | ai-companion
**Companion-chatbot laws are met.** For an AI that acts as a friend or persona, or sustains a relationship with the user:
  - California SB 243 (since Jan 1, 2026): disclose that it's AI whenever a reasonable person could be misled; keep a protocol that prevents self-harm content and refers users to crisis services, and publish that protocol on your website; for users known to be minors, disclose AI, remind them to take a break at least every 3 hours, and block sexual content. Annual reports start July 1, 2027. Users can sue for at least $1,000 per violation.
  - New York (since Nov 5, 2025): detect crisis signs and refer to help; say it isn't human at the start of a conversation and at least every 3 hours.
  - Washington and Oregon have similar laws from Jan 1, 2027. California SB 1119 (signed Sept 2026; verify details) adds age checks, parent alerts and audits from July 2027.
- Check: disclosure text and its timer; the crisis protocol in code and on a public page; how minors are detected.

### AI-06 | high | ai + android
**Google Play: users can report offensive AI output from inside the app.**
- Check: a report or flag control on AI responses and generated content.

### AI-07 | high | ai
**Every AI call has limits.** `max_tokens` (or the equivalent) is set, input length is capped, a timeout is set, retries back off, and a per-user daily quota is enforced (see SEC-06).
- Check: every AI SDK call site for these settings.

### AI-08 | high | ai
**User input can't override the AI's instructions or permissions.** Clients can send only user messages (never system or developer roles); the AI only has the tools and data the current user already has access to; any tool call that changes data is authorized on the server like a normal request; system prompts contain no secrets; AI output shown as HTML or markdown is sanitized.
- Check: which message roles the server accepts from the client; tool/function definitions and their handlers; secrets inside prompt strings; markdown rendering without sanitizing.

### AI-09 | medium | ai
**AI failures degrade gracefully.** Provider errors, rate limits, refusals and timeouts show a clear message; the rest of the app keeps working; the kill switch (LCH-04) can turn AI features off.
- Check: error handling around AI calls; what happens when the API key is missing or invalid.

### AI-10 | high | ai-media
**Generated media is marked and filtered.** Images, audio and video you generate carry machine-readable AI marking (EU AI Act Article 50(2); systems already on the market before Aug 2, 2026 have until Dec 2, 2026), and generation blocks illegal content (the EU now bans nudifier apps and CSAM generation outright).
- Check: provider watermark/C2PA settings or metadata; moderation on inputs and outputs.

### AI-11 | medium | ai
**Prompt and response logs are minimal and protected.** Kept only as long as needed, access-restricted, left out of analytics, and covered by the privacy policy.
- Check: where prompts and responses are stored, for how long, and who can read them.
