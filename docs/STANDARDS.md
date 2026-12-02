# dev-standards: standards status

Written by the dev-standards audit skill.

Status values:
- **TODO:** not checked yet, or couldn't be checked this time (say why)
- **PASS:** met, with evidence
- **FAIL:** the main requirement isn't met
- **PARTIAL:** the main requirement is met, but a secondary part isn't
- **MANUAL:** only you can do or verify it
- **N/A:** doesn't apply, or the thing it governs doesn't exist yet (say which)

## Profile
Last audit: 2026-12-02 (default scope)
Last screens run: never
Countries served: none (a developer tool: it serves no end users and collects no data)

| Flag | On | Meaning | Note |
|---|---|---|---|
| web | no | Website or web app | Markdown skills and local Node scripts, no web UI |
| ios | no | App on the Apple App Store | |
| android | no | App on Google Play | |
| external-users | no | People outside your team use it or send it their data (customers, visitors, leads). No for a personal or internal-only tool | Public, but people only download it; nobody sends it data |
| accounts | no | Anyone logs in, including staff-only admin logins | |
| public-signup | no | Anyone outside your team can create an account (staff-only logins don't count) | |
| database | no | Stores data in a database | |
| uploads | no | Users upload files | |
| payments | no | Takes money, including in-app purchases | |
| subscriptions | no | Recurring billing or auto-renewal | |
| ai | no | Calls an AI model API | The skills run inside Claude Code; the repo calls no model API itself |
| ai-chat | no | Users send free-form messages to an AI | |
| ai-companion | no | The AI acts as a friend, partner or character, or offers emotional support across conversations. Customer-service, productivity and technical-help bots don't count | |
| ai-media | no | Generates images, audio or video | |
| email | no | Sends email, including sign-up and password-reset emails | |
| messaging | no | Sends SMS or WhatsApp messages (usually paid per message) | |
| scraping | no | Collects data from other websites or looks up people's contact details (scraping, lead generation) | |
| health | no | Stores or processes health information about people (records, symptoms, prescriptions, appointments, lab files, wellness data) | The health checklist is content here, not data |
| public-pages | no | Public pages meant to rank in search | |
| eu | no | Users in the EU or UK | |
| minors | no | Users under 18 are allowed (an 18+ minimum checked at signup counts as no) | |

## Data inventory
None. Nothing in this repo sends user data anywhere. /screens setup downloads Playwright's browsers from Playwright's servers, `readme.mjs check --render` loads Mermaid from jsDelivr, and screenshots stay on the user's machine.

| Service | Used for | Data it receives | In privacy policy |
|---|---|---|---|

## Status

| ID | Sev | Item | Status | Evidence / fix | Checked |
|---|---|---|---|---|---|
| SEC-01 | critical | No secrets in client code or the repo. | PASS | Every file and commit message scanned for API key, token, private key and password patterns: none. No .env files are used. | 2026-12-02 |
| SEC-08 | high | Input is validated on the server and queries are parameterized. | PASS | No server or SQL. Script inputs are checked: screen names keep file paths safe (capture-web.mjs:20, 189), non-local URLs are refused (capture-web.mjs:19, 173), sets, devices and modes must exist in devices.json (capture-web.mjs:180), git runs through execFileSync with no shell (capture-web.mjs:43, needs-run.mjs:35), generated HTML escapes all text (contact-sheet.mjs:153, showcase.mjs). | 2026-12-02 |
| SEC-09 | medium | No known high or critical vulnerabilities in dependencies. | N/A | No dependencies: no package.json, and scripts import only node: modules. /screens installs playwright@1.65.1 separately (playwright.mjs:7). | 2026-12-02 |
| SEC-11 | medium | Errors and logs don't leak. | PASS | Scripts print one-line errors through fail() (checklist.mjs:41, capture-web.mjs:22, readme.mjs). App console errors are capped at 3 messages of 200 characters (capture-web.mjs:237) and stay in git-ignored .screens/runs/ on the user's machine. | 2026-12-02 |
| SEC-14 | high | Environments are separated. | N/A | Nothing is deployed. /screens itself refuses non-local URLs unless allowRemote is set (capture-web.mjs:173). | 2026-12-02 |
| LEG-14 | medium | Everything you ship is licensed for commercial use. | PASS | Text written from scratch with sources credited (CREDITS.md:3). The images in docs/images/ are captures of my own test site. No fonts or icons shipped. | 2026-12-02 |
| PERF-10 | low | No unused dependencies and no duplicate libraries. | PASS | No dependencies; Playwright is loaded only when needed (playwright.mjs:17). | 2026-12-02 |
| PERF-11 | medium | Caching is deliberate. | N/A | No server and no caching. | 2026-12-02 |
| CQ-01 | high | A formatter runs automatically and the code is formatted. | FAIL | No formatter config and no CI. Fix: add Biome (biome.json) for the .mjs scripts and run `biome ci` in a GitHub Actions workflow. | 2026-12-02 |
| CQ-02 | high | A strict linter passes with zero warnings. | FAIL | No linter. Fix: Biome's recommended rules (the same tool as CQ-01), zero warnings in CI. | 2026-12-02 |
| CQ-03 | high | Types are strict. | FAIL | Plain JavaScript with no checkJs, no JSDoc types and no recorded reason. Fix: `// @ts-check` plus a jsconfig.json with checkJs and strict, checked by `tsc --noEmit` in CI; or record in CLAUDE.md why plain JS is enough here. | 2026-12-02 |
| CQ-04 | medium | There's no dead code. | PASS | Every declared function and export in skills/*/scripts is used. No commented-out code, debug logs or leftover TODOs (the "TODO" strings are status values). | 2026-12-02 |
| CQ-05 | medium | Files and functions stay small and focused. | PARTIAL | All files are under 400 lines (largest: capture-web.mjs, 321). One function is over 60 lines: measure() at 93 (capture-web.mjs:52). Fix: split it into overflow, cut-off and spilling text, and contrast helpers. | 2026-12-02 |
| CQ-06 | medium | The folder structure is consistent and predictable. | PASS | One folder per skill, each with SKILL.md plus reference/, templates/ or scripts/. The layout is documented in README.md (Repo layout) and CLAUDE.md. | 2026-12-02 |
| CQ-07 | medium | Names say what things are. | PASS | Files and ids are kebab-case; functions are camelCase and named for what they do (loadPlaywright, problemsOf, statusBlock, anchorsOf). | 2026-12-02 |
| CQ-08 | medium | Errors are handled one consistent way. | PASS | Every script exits through fail() with a message. Catches either rethrow or return null with a reason (playwright.mjs:21-22, needs-run.mjs:35). No empty catch blocks. Installers use `set -eu` (install.sh:11) and stop on errors (install.ps1). | 2026-12-02 |
| CQ-09 | medium | Configuration is checked at startup. | PASS | capture-web.mjs checks the config file, baseUrl, set, devices, modes and screen names before launching a browser (capture-web.mjs:167-189). A missing Playwright prints the setup commands (playwright.mjs:17). No environment variables are required. | 2026-12-02 |
| CQ-10 | high | Core logic has tests, and they run in CI. | FAIL | No tests in the repo; the scenario tests used while building lived in temporary folders. Fix: node:test files for checklist.mjs (validate, rows), needs-run.mjs (its 8 scenarios), contact-sheet.mjs (problemsOf, summarize) and readme.mjs (status, check), run in CI. | 2026-12-02 |
| CQ-11 | high | Checks block bad merges and deploys. | FAIL | No CI, and main is effectively the deploy: every machine that pulls gets changes at once. Fix: a GitHub Actions workflow running validate, format, lint and tests on pushes and pull requests. | 2026-12-02 |
| CQ-12 | low | Dependencies are current and there's one way to install them. | PASS | No dependencies or lockfiles. Playwright is pinned to 1.65.1 (playwright.mjs:7), released 2026-11-13. | 2026-12-02 |
| CQ-13 | low | Comments explain why, not what. | PASS | Comments explain intent, e.g. what measure() detects and why the 3:1 threshold (capture-web.mjs:49-51). | 2026-12-02 |
| CQ-14 | medium | A new developer can get it running from the README. | PASS | README.md covers requirements, macOS and Windows install with a public clone, use, layout and troubleshooting, and its commands match the scripts. | 2026-12-02 |
| DOC-01 | high | The README says what the project is. | PASS | README.md top: name, one-sentence purpose (my projects, applied by Claude Code), the version badge as status, and a table of the four pieces and when each runs. | 2026-12-02 |
| DOC-02 | medium | An architecture diagram shows how the parts fit. | PASS | "How it fits together" diagram: repo folders, the links install.sh and install.ps1 create in ~/.claude, and every session; matches scripts/install.sh. | 2026-12-02 |
| DOC-03 | medium | The stack is listed with versions. | PASS | "Stack and requirements" table: Node 18+, Playwright 1.65.1, Node 22.12+ for agent-device, PowerShell 5.1+, POSIX shell. | 2026-12-02 |
| DOC-04 | medium | The project structure is mapped. | PASS | "Repo layout" tree matches `git ls-files`, including the new readme.mjs, showcase.mjs and docs/STANDARDS.md. | 2026-12-02 |
| DOC-07 | medium | Deployment and operations are documented. | PASS | Not deployed: install, update, undo and move steps for macOS and Windows, and what the installer creates (README.md, Install). | 2026-12-02 |
| DOC-08 | medium | Docs links work and diagrams render. | PASS | `readme.mjs check --docs --render`: no problems or warnings in README.md or docs/; all 6 diagrams render, none taller than a screen. | 2026-12-02 |
| DOC-09 | critical | Docs leak nothing sensitive. | PASS | `readme.mjs check --docs`: no secrets, personal emails or phone numbers. No private project names in README, ROADMAP or docs. This record lists no open security failures, and the status block is written with `--public` for the public repo. | 2026-12-02 |
| DOC-10 | low | The docs are indexed and licensed. | PASS | "Docs and license" links ROADMAP, CREDITS and this record, and says no license is chosen yet. | 2026-12-02 |
