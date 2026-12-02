# dev-standards

My standards for every project, applied by Claude Code: rules that load in every session, plus three skills that set up a project, check it against a checklist and keep its README documented, and test its screens on phones, foldables and tablets.

![version](https://img.shields.io/badge/version-0.5.0-2563eb)
![checklist items](https://img.shields.io/badge/checklist_items-140-16a34a)
![skills](https://img.shields.io/badge/skills-kickoff_%7C_audit_%7C_screens-7c3aed)
![runs on](https://img.shields.io/badge/runs_on-macOS_%7C_Windows_%7C_Linux-475569)
![built for](https://img.shields.io/badge/built_for-Claude_Code-d97757)

| Piece | What it does | When |
|---|---|---|
| **Always-on rules** | No secrets in client code, private storage buckets, no fake testimonials, one animation library, small focused code, accessible contrast... (`global/dev-standards.md`, ~30 lines) | Every session, in every project |
| **`/kickoff`** | Interviews me about a project and writes its spec, design, standards and marketing files | Starting a project, or adopting dev-standards in an existing one |
| **`/audit`** | Checks the project against the checklist items that apply (140 in total), records evidence, brings the README up to date with diagrams, stack, setup and screenshots, and reports failures worst first | While building, and before launch |
| **`/screens`** | Screenshots the key screens on up to 16 phones, foldables and tablets in light, dark and largest-text modes, then reviews them | When `/kickoff` or `/audit` says a run is needed |

Legal, AI, health and app-store facts were verified on 2026-09-24 and are re-checked every 6 months. They're reminders, not legal advice.

## Contents
- [How it fits together](#how-it-fits-together)
- [A project's life](#a-projects-life)
- [Files each project gets](#files-each-project-gets)
- [The checklist](#the-checklist)
- [Screens](#screens)
- [Documentation](#documentation)
- [Stack and requirements](#stack-and-requirements)
- [Install](#install)
- [Use](#use)
- [Repo layout](#repo-layout)
- [Change the standards](#change-the-standards)
- [Troubleshooting](#troubleshooting)
- [Optional companions](#optional-companions)
- [Standards status](#standards-status)
- [Docs and license](#docs-and-license)

## How it fits together

The installer links this repo into Claude Code's settings folder (`~/.claude`). Nothing is copied, so editing the repo or running `git pull` updates every project at once.

```mermaid
flowchart LR
  subgraph repo["dev-standards repo"]
    rules["global/<br>always-on rules"]
    kickoff["skills/kickoff<br>interview + templates"]
    audit["skills/audit<br>11 checklists, 140 items<br>+ README guide"]
    screens["skills/screens<br>device list + scripts"]
  end
  subgraph claude["~/.claude (links)"]
    linkRules["rules/dev-standards"]
    linkSkills["skills/kickoff, audit, screens"]
  end
  rules -- installer --> linkRules
  kickoff -- installer --> linkSkills
  audit -- installer --> linkSkills
  screens -- installer --> linkSkills
  linkRules --> session(["Every Claude Code session,<br>in any project"])
  linkSkills --> session
```

## A project's life

```mermaid
flowchart TD
  start(["New or existing project"]) --> kick["/kickoff<br>interview, then project files"]
  kick --> build["Build<br>always-on rules apply"]
  build --> changed{"UI changed since the<br>last screens run?"}
  changed -- yes --> scr["/screens<br>phones, foldables, tablets"]
  changed -- no --> aud["/audit<br>checklists + README"]
  scr --> aud
  aud --> bad{"Critical or high<br>failures?"}
  bad -- yes --> fix["Fix them one at a time"] --> aud
  bad -- no --> more{"Ready to launch?"}
  more -- not yet --> build
  more -- yes --> launch["/audit launch, /screens,<br>built-in /security-review"]
  launch --> done(["Launch"])
```

You never paste anything at the start of a session: the always-on rules and the project's own `CLAUDE.md` load by themselves.

## Files each project gets

| File | Holds | Written by | Read by |
|---|---|---|---|
| `README.md` | What it is, architecture diagram, stack, setup, structure, deployment, screenshots, standards status chart | `/kickoff` starts it; `/audit` keeps it current | Everyone, starting with newcomers |
| `CLAUDE.md` | Stack, commands, pointers to the files below | `/kickoff` (only adds to an existing one) | Every session in that project |
| `docs/SPEC.md` | Purpose, users, v1 features with testable acceptance criteria | `/kickoff` | Feature work, `/screens` (key screens) |
| `DESIGN.md` | Style, color and type tokens, one animation library per codebase ([Google's DESIGN.md format](https://github.com/google-labs-code/design.md)) | `/kickoff` | UI work, `/screens` review |
| `docs/STANDARDS.md` | Feature flags, countries served, data inventory, every applicable item's status with evidence, dates of the last audit and screens run | `/kickoff` creates it | `/audit` and `/screens` keep it current |
| `docs/MARKETING.md` | Audience, positioning, voice, real proof only | `/kickoff` (public products) | Marketing and copy work |
| `.screens/config.json` | Which screens `/screens` captures, the local or staging URL, locale | `/screens` (first run) | `/screens` |
| `.screens/runs/` | Screenshots and comparison sheets (git-ignored) | `/screens` | Reviews, `/audit` evidence |
| `docs/images/screens/` | Clean screenshots for the README (no review flags) | `/screens` or `/audit`, from the latest run | `README.md` |

<details>
<summary>What <code>docs/STANDARDS.md</code> looks like (example)</summary>

```markdown
## Profile
Last audit: 2026-11-30 (default)
Last screens run: 2026-11-30 at a1b2c3d (web: 11 devices, 3 modes, 6 screens)
Countries served: Honduras

| Flag | On | Meaning | Note |
|---|---|---|---|
| web | yes | Website or web app | |
| accounts | yes | Anyone logs in, including staff-only admin logins | |
| public-signup | no | Anyone outside your team can create an account | Staff-only admin |
| payments | no | Takes money, including in-app purchases | |

## Status
| ID | Sev | Item | Status | Evidence / fix | Checked |
|---|---|---|---|---|---|
| SEC-01 | critical | No secrets in client code or the repo. | PASS | .gitignore:3 ignores .env*; no keys in src/ | 2026-11-30 |
| FE-13 | high | Layouts adapt to every screen size. | FAIL | screens 2026-11-30: home scrolls sideways on 360-px phones (div.promo); fix: max-width 100% | 2026-11-30 |
| LCH-02 | critical | Backups exist and a restore has been tested. | MANUAL | restore not tested yet | 2026-11-30 |
```
Statuses: TODO, PASS, FAIL, PARTIAL, MANUAL (only I can do or confirm it), N/A (with a reason).
</details>

## The checklist

140 pass/fail items in 11 checklists. Each project only gets the ones its flags turn on.

```mermaid
pie showData
  title Checklist items by area
  "Legal and privacy" : 17
  "Security" : 14
  "Performance" : 14
  "Code quality" : 14
  "Frontend" : 13
  "Launch" : 13
  "Mobile launch" : 12
  "AI features" : 11
  "Health data" : 11
  "Marketing and SEO" : 11
  "Documentation" : 10
```

| Area | IDs | Covers | Applies when |
|---|---|---|---|
| Security | SEC-01 to 14 | Secrets, database access rules, private uploads, server-side authorization, login abuse, paid endpoints, webhooks, input validation, vulnerable dependencies, headers, sessions, separate environments | Every project |
| Legal and privacy | LEG-01 to 17 | Privacy policy that matches the code, terms, account deletion, data export, cookie consent, no fake social proof, subscription consent, easy cancel, renewal reminders, minimum age, refunds, marketing messages, licenses, accessibility law, minors, scraping sources | Outside users, plus feature flags |
| Health data | HLT-01 to 11 | Which laws apply, consent-based access, vendor agreements, access logs, health data out of logs and URLs, encryption and two-factor, retention, AI on health data, breach plan, patient copies, no test data in production | `health` |
| AI features | AI-01 to 11 | Telling users it's AI, provider privacy, iOS consent, self-harm handling, companion-chatbot laws, call limits, prompt injection, graceful failures, labeled media, minimal logs | `ai` and its kinds |
| Performance | PERF-01 to 14 | Measured page speed, queries in loops, pagination, indexes, pooling, images, lazy loading, bundle size, caching, layout shift, mobile lists | Web, database or mobile |
| Code quality | CQ-01 to 14 | Formatter, strict lint and types, dead code, file and function size, structure, naming, errors, config checks, tests, CI gates, dependencies, comments, setup README | Every project |
| Documentation | DOC-01 to 10 | README purpose and screenshot, architecture diagram, stack with versions, structure map, current screenshots, data-model diagram, deployment, working links and diagrams, nothing sensitive in docs, docs index and license | Every project (screenshots: web or mobile; data model: database) |
| Frontend | FE-01 to 13 | DESIGN.md followed, one animation library, contrast, loading/empty/error states, keyboard and screen readers, phone layout, dead ends, fonts, dark mode, large text, complete translations, foldables and tablets | Web or mobile |
| Marketing and SEO | MKT-01 to 11 | Titles and descriptions, share previews, sitemap, canonical URLs, structured data, analytics, landing page, store listings, launch assets | Public pages or store apps |
| Launch | LCH-01 to 13 | Live payment keys, tested restores, spend caps, kill switch, error reporting, uptime, email authentication, signup test, end-to-end run, beta, rollback, domain, legal links | `/audit launch` or `all` |
| Mobile launch | MOB-01 to 12 | In-app deletion, privacy declarations, restore purchases, reviewer account, over-the-air hotfixes, crash symbols, forced updates, phased rollout, store build rules, real devices, permissions, bad networks | iOS or Android |

<details>
<summary>The 21 feature flags <code>/kickoff</code> sets</summary>

| Group | Flags |
|---|---|
| Platforms | `web`, `ios`, `android` |
| Who uses it | `external-users` (people outside the team), `accounts` (any login), `public-signup` (outsiders can create accounts), `minors` (under 18 allowed), `eu` (EU or UK users) |
| Data and money | `database`, `uploads`, `payments`, `subscriptions`, `health` |
| AI | `ai`, `ai-chat` (free-form chat), `ai-companion` (friend or persona), `ai-media` (generated images, audio, video) |
| Reaching people | `email`, `messaging` (SMS or WhatsApp), `scraping` (collecting data or contact details), `public-pages` (meant to rank in search) |

Items use them in their `applies-to` field: `,` means any of, `+` means all of, and `mobile` means ios or android. Laws from the US, EU or UK are labeled "best practice here" when the project's "Countries served" line doesn't include those places.
</details>

## Screens

`/screens` shows how the key screens look across devices without touching a real phone. It runs on my own machine, for free.

```mermaid
flowchart TD
  subgraph capture["1. Capture"]
    direction LR
    cfg[".screens/config.json<br>key screens, URL, locale"] --> cap["capture-web.mjs<br>Playwright device profiles"] --> shots["one PNG per screen,<br>mode and device<br>+ manifest.json"]
  end
  subgraph review["2. Review and record"]
    direction LR
    sheets["contact-sheet.mjs<br>comparison sheets<br>+ index.html"] --> look["Claude reviews them<br>with review.md"] --> std["docs/STANDARDS.md<br>FE items + last run"]
  end
  capture --> review
```

| Set | Devices |
|---|---|
| `quick` (4) | Budget Android, small iPhone, Galaxy Z Fold open, Galaxy Tab landscape |
| `default` (11) | Budget Android (Moto G4), mid-range Samsung (Galaxy A55), compact Samsung (Galaxy S24), small iPhone (SE), large iPhone (17 Pro Max), Galaxy Z Fold folded and open, Galaxy Tab S9 and iPad Pro 11 in portrait and landscape |
| `full` (16) | Default plus Pixel 9, iPhone 17, Galaxy Z Flip 7, the open Fold in landscape, iPad mini |

- **Modes:** light, dark and largest text, in the project's language and time zone (`es-HN` and Tegucigalpa by default).
- **Web apps:** iPhones and iPads render with Safari's engine (WebKit), Android devices with Chrome's (Chromium).
- **Native apps:** the iOS Simulator and Android Emulator, with agent-device to move through the app. Steps in `skills/screens/reference/native.md`, first tried on a Mac.
- **Safety:** local servers only, or a staging URL I confirm (`allowRemote`). It never touches production, and uses test accounts only.

![A comparison sheet: four phones, with automatic flags in red under each device](docs/images/screens-example.png)

*One sheet from a test site with planted problems. The red flags under each device are automatic. Here the promo box makes the page scroll sideways on 360-pixel phones, the nav hides "Contacto y horarios", and product names are cut off.*

Automatic flags from the same test site on the default 11 devices. Each line gives the screen and the problem, then the devices and modes it showed up on. They're leads to confirm on the screenshots:

```text
home: scrolls sideways by 20 to 140px (div.promo 140px past the edge) (worst: Budget Android, large-text) | Budget Android, Mid-range Samsung, Compact Samsung, Small iPhone, Large iPhone, Galaxy Z Fold (folded) | every mode
home: low-contrast text: div.promo "Promoción: 3 pupusas revueltas" 1.0:1; h2.card-title "Pupusa revuelta con queso y lo" 1.2:1 | all 11 devices | dark
home: cut-off text: header.nav hides "Contacto y horarios" | Budget Android, Mid-range Samsung, Compact Samsung, Small iPhone, Large iPhone, Galaxy Z Fold (folded), Galaxy Tab, iPad Pro 11 | every mode
menu: stays light in dark mode while other screens go dark | all 11 devices | dark
menu: no text grew with the larger text setting (sized in px?) | all 11 devices | large-text
```

**When a run is needed:** `skills/screens/scripts/needs-run.mjs` compares the last run (recorded in `docs/STANDARDS.md` or `.screens/runs/`) with the UI files changed since. `/kickoff` and `/audit` run it and report one of:

```text
NEEDED (web): 14 UI files changed since the last run on 2026-11-30 (a1b2c3d), e.g. app/page.tsx, DESIGN.md
NOT NEEDED (web): no UI changes since the last run on 2026-11-30 (a1b2c3d)
N/A: the profile says the project has no web or mobile screens (web, ios and android are all no)
```

Emulation isn't a real phone: before a launch, still try one real low-end Android phone for speed and touch.

## Documentation

Every `/audit` (default, `all` or `docs` scope) brings the project's README up to date: clean, organized and accurate, so someone new can understand the project and get it running from the README alone. It follows `skills/audit/reference/readme.md`, starts from a template when there's no README, and edits only documentation: `README.md` and files under `docs/`, including `docs/STANDARDS.md` and screenshots in `docs/images/`. Other scopes refresh just the status section.

```mermaid
flowchart TD
  subgraph write["1. Write"]
    direction LR
    read["Read the project<br>code, config, SPEC,<br>STANDARDS"] --> sections["Write or refresh<br>the README sections"] --> shots["Clean screenshots<br>showcase.mjs"]
  end
  subgraph verify["2. Verify"]
    direction LR
    status["Standards status<br>readme.mjs status"] --> check{"readme.mjs check<br>links, secrets,<br>diagrams render"} --> ready(["Ready to review<br>and commit"])
  end
  write --> verify
```

| README section | What goes in | Taken from |
|---|---|---|
| Title | Name, one-sentence purpose, badges only when they carry information | SPEC, manifests |
| Hero screenshot | The main screen on a phone, the open foldable and a tablet, once `/screens` has run | latest `/screens` run |
| What it does | Who it's for and the key features | SPEC key flows |
| How it works | Mermaid architecture diagram, plus the main flow if it helps | code, data inventory |
| Stack | Technologies with versions | manifests, config |
| Getting started | Prerequisites, install, run and test commands, environment variables (names only) | scripts, `.env.example` |
| Project structure | Annotated folder tree | the repo |
| Data model | Mermaid entity-relationship diagram (database projects) | schema, migrations |
| Deployment | Environments, deploy and roll back, where logs go | CI, hosting config |
| Screenshots | The key screens, once `/screens` has run | latest `/screens` run |
| Standards status | Generated summary line, pie chart and per-checklist table | `docs/STANDARDS.md` |
| Docs and license | Links to SPEC, DESIGN, STANDARDS, changelog; the license | files present |

![README screenshot made by showcase.mjs: the home screen on a phone, the open Galaxy Z Fold and an iPad in landscape](docs/images/showcase-example.png)

*A README screenshot made by `showcase.mjs` from a `/screens` run: same screens, no review flags.*

- **Keeps what's good:** the owner's sections and wording stay while they're accurate. Long walkthroughs and duplicates move into `docs/` with a pointer, and every move and removal is listed in the report.
- **Verified:** every command, path, version and variable name is checked against the repo, and nothing is invented: a missing rollback procedure is flagged, not made up.
- **Safe:** no secrets, real customer data or production screenshots. In a public repo, the status section shows totals only, and a `docs/STANDARDS.md` with open security failures stays uncommitted.
- **Checked:** `readme.mjs check --docs --render` checks the README and every file under `docs/`: links, anchors, images, code blocks, secrets, personal emails and phone numbers. It also draws every diagram; rendering loads Mermaid from jsDelivr, so it asks first.

This README follows the same guide; its own status section is at the end.

## Stack and requirements

| Part | Built with | Needs |
|---|---|---|
| Skills and checklists | Markdown in the [Agent Skills](https://agentskills.io) format (`SKILL.md` plus reference files) | [Claude Code](https://claude.com/claude-code) (desktop app or CLI) |
| Checklist and README helpers (`checklist.mjs`, `readme.mjs`) | Node.js, no dependencies | Node 18+; `readme.mjs check --render` also uses Playwright and loads Mermaid from jsDelivr |
| `/screens` for web | Node.js scripts + [Playwright](https://playwright.dev) 1.65.1 (Chromium and WebKit) | Node 18+; Playwright installs on first run into `~/.dev-standards/tools`, about 1 GB, shared by every project |
| `/screens` for native apps | iOS Simulator (Xcode), Android Emulator (Android Studio), [agent-device](https://github.com/callstack/agent-device) | A Mac for iOS; Node 22.12+ for agent-device |
| Installers | `install.sh` (POSIX shell, symlinks), `install.ps1` (Windows PowerShell 5.1+, directory junctions) | git |
| Packaging | Claude Code plugin and marketplace manifests (`.claude-plugin/`) | Optional |

## Install

### macOS (primary)

Clone the repo and run the installer:

```bash
git clone https://github.com/mvillafranca98/dev-standards.git ~/dev-standards
cd ~/dev-standards
sh scripts/install.sh
```

- Update later: `cd ~/dev-standards && git pull`, then run the installer again if the update added a skill.
- Undo: `sh scripts/install.sh --uninstall`
- Moved the repo: `sh scripts/install.sh --force`
- Linux works the same way.

### Windows

In PowerShell:

```powershell
git clone https://github.com/mvillafranca98/dev-standards.git $HOME\dev-standards
cd $HOME\dev-standards
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install.ps1
```

`-ExecutionPolicy Bypass` applies to this one run only; it doesn't change any system setting. The links are directory junctions, which need no admin rights.

- Undo: run the same command with `-Uninstall`.
- Moved the repo: run it again with `-Force`.

### What the installer creates

| Link in `~/.claude` | Points to |
|---|---|
| `rules/dev-standards` | `global/` (always-on rules) |
| `skills/kickoff`, `skills/audit`, `skills/screens` | `skills/<name>` |

Real folders are never overwritten or deleted. Open a new Claude Code session afterwards: `/kickoff`, `/audit` and `/screens` show up when you type `/`.

### As a plugin instead

The repo is also a Claude Code plugin marketplace:

```text
/plugin marketplace add mvillafranca98/dev-standards
/plugin install dev-standards@dev-standards
```

The skills are then `/dev-standards:kickoff`, `/dev-standards:audit` and `/dev-standards:screens`. Plugins can't ship always-on rules, so also run the installer with `--rules-only` (macOS) or `-RulesOnly` (Windows). Pick one method; installing both shows each skill twice.

## Use

| Situation | Do this |
|---|---|
| New project | `/kickoff`, optionally with a one-line description |
| Every session | Nothing. The rules and the project's CLAUDE.md load on their own. |
| Existing project | `/kickoff` once to create the files, then `/audit` |
| Regular check while building | `/audit` (everything except the launch checklists) |
| One area | `/audit security`, `performance`, `quality`, `docs`, `legal`, `health`, `ai`, `frontend` or `marketing` |
| Refresh the README only | `/audit docs` (documentation checks plus the full README pass) |
| Specific items | `/audit SEC-01 SEC-04` |
| How it looks on phones, foldables and tablets | `/screens` (or `/screens quick`, `/screens full`, `/screens home checkout`) |
| Before launch | `/audit launch` (or `/audit all`) and `/screens`, then the built-in `/security-review` |

Every skill asks before installing anything or starting a server. None of them commits, pushes, deploys or touches production; you review the changed files and commit them.

## Repo layout

```text
dev-standards/
├── global/dev-standards.md           always-on rules, loaded in every session
├── skills/
│   ├── kickoff/
│   │   ├── SKILL.md                  interview and project files
│   │   ├── reference/choices.md      default stacks, styles, animation and tooling picks
│   │   └── templates/                CLAUDE, SPEC, DESIGN, STANDARDS, MARKETING
│   ├── audit/
│   │   ├── SKILL.md                  scopes, rules, README pass, report format
│   │   ├── checklists/               11 checklists, 140 items
│   │   ├── reference/readme.md       how project READMEs are written and checked
│   │   ├── templates/                README template for projects without one
│   │   └── scripts/                  checklist.mjs (items), readme.mjs (status block, checks)
│   └── screens/
│       ├── SKILL.md                  capture, review, record
│       ├── devices.json              device sets and modes (editable)
│       ├── reference/                review.md (what to look for), native.md (simulators)
│       ├── scripts/                  capture-web, contact-sheet, showcase, needs-run, playwright
│       └── templates/config.json     starting point for .screens/config.json
├── scripts/install.sh, install.ps1   link everything into ~/.claude
├── .claude-plugin/                   plugin and marketplace manifests
├── docs/STANDARDS.md                 this repo's own audit
├── docs/images/                      README images
├── CLAUDE.md                         notes for Claude when editing this repo
├── ROADMAP.md                        plan and changelog
└── CREDITS.md                        where the ideas came from
```

## Change the standards

- **Always-on rules:** edit `global/dev-standards.md`. Keep it under about 40 lines. Every `.md` file in `global/` loads in every session, so put nothing else in that folder.
- **Add a checklist item** to the right file in `skills/audit/checklists/`, with the next free ID:

  ```markdown
  ### SEC-15 | high | web, accounts
  **One-sentence pass/fail statement.** More detail if needed.
  - Check: where to look or what to run.
  ```

  Severity is `critical`, `high`, `medium` or `low`. Applies-to uses the flags above. Never renumber or reuse an ID.
- **Validate** after editing: `node skills/audit/scripts/checklist.mjs validate`
- **Devices:** edit `skills/screens/devices.json`. Its `web` values must be device names in the pinned Playwright version (`skills/screens/scripts/playwright.mjs`).
- **Release:** bump the version in `.claude-plugin/plugin.json`, add a line to the changelog in `ROADMAP.md`, commit and push. Projects pick up changes on their next `/audit`.

## Troubleshooting

| Problem | Fix |
|---|---|
| `/kickoff`, `/audit` or `/screens` doesn't show up | Open a new Claude Code session. After an update that added a skill, run the installer again. |
| "Playwright isn't installed for /screens" | Run the two setup commands it prints (or let Claude run them). It's a one-time setup, about 1 GB. |
| `/screens` refuses a URL | It isn't local. Use a local server, or set `"allowRemote": true` in `.screens/config.json` for a staging URL you've confirmed isn't production. |
| Logged-in screens say "not captured" | Save a test-account session: `node ~/.dev-standards/tools/node_modules/playwright/cli.js codegen --save-storage .screens/auth.json <login URL>`, sign in, close the window. |
| iPhone shots show serif fonts on Windows | WebKit on Windows draws some fonts differently from a real iPhone. Judge layout there and fonts on a Mac. |
| Git errors in the repo folder | Synced folders (OneDrive, iCloud Drive, Dropbox) sometimes interfere with git. Move the repo out of them and run the installer again with `--force` or `-Force`. |
| `readme.mjs check` reports a diagram that doesn't render | Fix the Mermaid syntax it points to: put labels with spaces or symbols in quotes (`["..."]`). |

## Optional companions

From research on 2026-09-24; see ROADMAP.md for when to add them.

- [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli): real-browser end-to-end runs (LCH-09). Per its README: `npm i -g @playwright/cli@latest`, then `playwright-cli install --skills`. Its skill pre-approves every `npx` and `npm` command; narrow its `allowed-tools` to `playwright-cli`.
- [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills): `/spec`, `/constraints` and more. `/plugin marketplace add addyosmani/agent-skills`, then `/plugin install agent-skills@addy-agent-skills`.
- [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes): launch videos built from HTML. Turn its telemetry off with `npx hyperframes telemetry disable`.

<!-- dev-standards:status:start -->
## Standards status

Checked with [dev-standards](https://github.com/mvillafranca98/dev-standards). Last audit: 2026-12-02 (default scope). Last screens run: never.

**30 applicable items:** 21 pass, 5 fail, 1 partial, 3 n/a.

```mermaid
pie showData
  title 30 applicable items
  "Pass" : 21
  "Fail" : 5
  "Partial" : 1
  "N/A" : 3
```
<!-- dev-standards:status:end -->

## Docs and license

- [Roadmap and changelog](ROADMAP.md) · [Credits](CREDITS.md) · [This repo's audit](docs/STANDARDS.md)
- License: none chosen yet, so all rights are reserved.
- The legal, AI and health checklists are reminders with sources and dates, not legal advice. Re-verify them every 6 months, and ask a lawyer before relying on them.
