# Plan

## Phase 1: set up
- [x] Build the repo: always-on rules, kickoff and audit skills, templates, installers
- [x] Test the installers, the checklist validator and every skill on sample projects
- [x] Windows: run `scripts/install.ps1`; /kickoff, /audit and /screens show up
- [ ] Mac: clone the repo and run `sh scripts/install.sh` (see README)
- [ ] Read `global/dev-standards.md` (it loads in every session) and change anything I disagree with

## Phase 2: pilot on real projects
- [x] Full review of a live health app, passes 1 to 5 (purpose, health and security, product check, legal, code quality)
- [ ] Finish its passes 6 and 7 (market and UX, frontend and performance), then decide whether the product check and the market and UX passes become skills
- [ ] Run /kickoff and /audit on a second live project; note false alarms and misses
- [ ] First /screens run on a real web app, then on a native app on the Mac (simulators and emulators)

## Phase 3: tools that enforce
- [ ] CI for this repo: checklist validation, formatting, linting and tests on every push (CQ-01, CQ-02, CQ-10, CQ-11 in docs/STANDARDS.md)
- [ ] Install playwright-cli for LCH-09 end-to-end runs
- [ ] Optional: addyosmani/agent-skills for /spec and /constraints
- [ ] Add CI templates projects can copy: secret scanning (gitleaks), dependency audit, Lighthouse budgets
- [ ] Optional: HyperFrames for launch videos (telemetry off)

## Ongoing
- When a project hits a problem the checklists missed, add one item with the next free ID, then validate.
- Re-verify legal-privacy.md, health-data.md, ai-features.md and launch-mobile.md every 6 months. Next: March 2027.
- When Playwright adds new phones, foldables or tablets, update `skills/screens/devices.json` and the pinned version in `skills/screens/scripts/playwright.mjs`.
- Keep `global/` under about 40 lines; anything situational belongs in a checklist.

## Changelog
- 0.5.1 (2026-12-02): `readme.mjs check --render` warns when a diagram would be taller than a screen on GitHub, and the README guide says how to keep diagrams compact. This README's "A project's life" diagram is less than half its old height.
- 0.5.0 (2026-12-02): /audit now brings each project's README up to date: purpose and features, an architecture diagram, stack, setup and environment variables, structure, a data-model diagram, deployment, screenshots and a generated standards status chart. It follows `skills/audit/reference/readme.md`, starts from a template when there's no README, keeps the owner's accurate content, and verifies the README and docs/ with `readme.mjs check --docs --render` (links, anchors, images, secrets and personal details, and every Mermaid diagram drawn). New documentation checklist (DOC-01 to DOC-10) and `/audit docs` scope; /screens gained `showcase.mjs` for clean README screenshots; /kickoff writes a starter README. First public release. 140 items.
- 0.4.0 (2026-11-30): new /screens skill. It screenshots key screens on 4, 11 or 16 devices (Android phones, iPhones, Galaxy Z Fold folded and open, Android and iPad tablets in both orientations) in light, dark and largest-text modes, in the project's language. Web apps use Playwright 1.65.1; native apps use the iOS Simulator and Android Emulator. It builds comparison sheets with automatic flags (sideways scrolling, low-contrast text, clipped text, text that ignores the size setting, failed loads, console errors) and records findings in STANDARDS.md. /kickoff and /audit run needs-run.mjs to say when a project needs a run, and /audit uses recent runs as evidence. New frontend items: FE-11 large text, FE-12 complete translations and local formats, FE-13 layouts for small phones, foldables and tablets. 130 items.
- 0.3.1 (2026-09-24): health-data facts checked against primary sources and corrected: HIPAA's scope, the FTC rule's narrower reach, HIPAA doesn't yet require encryption or two-factor (a 2025 proposal would, still not final), breach and record-copy deadlines, and FDA decision-support nuances. Added Honduras law (no general data-protection law yet; constitutional habeas data; penal code on medical secrets) and HIPAA agreement availability by vendor. New "Countries served" profile line: /kickoff asks for it, and /audit labels US/EU/UK-only laws "best practice here" when they don't apply.
- 0.3.0 (2026-09-24): health-data checklist (HLT-01 to HLT-11) and a `health` flag: applicable laws, consent-based access that revokes properly, vendor agreements, access logging, health data kept out of logs and URLs, encryption and two-factor for staff, retention that matches promises, AI on health data, breach plan, patient export, no test data in production. Found by reviewing a real health app. 127 items.
- 0.2.1 (2026-09-24): new public-signup flag, so staff-only logins (CRMs, admin panels) no longer trigger account deletion, age gate and stranger-signup items (LEG-04, LEG-05, LEG-11, LCH-08, MOB-01). /kickoff reminds you to follow each project's commit rules.
- 0.2.0 (2026-09-24): code-quality checklist (14 items: formatter, strict lint and types, dead code, size, structure, naming, errors, config, tests, CI gates) plus code rules in the always-on file and a tooling step in /kickoff. New flags from reviewing real projects: external-users (stops privacy-policy false alarms on personal tools), messaging (SMS/WhatsApp costs), scraping (new LEG-17). /kickoff never condenses an existing CLAUDE.md; /audit never commits, pushes or deploys. 116 items.
- 0.1.0 (2026-09-24): first version, refined after test runs of /kickoff and /audit.
