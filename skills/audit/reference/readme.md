# Writing and refreshing the README

Goal: someone new understands what the project is, sees how it fits together and gets it running from the README alone. Aim for something they can read in 5 to 10 minutes: usually 150 to 350 lines. The README should be clean, organized and accurate, and easy to scan.

The audit edits only documentation: README.md, files under docs/ and images under docs/images/. It never changes code or config. Order of work: write the README (this guide), grade the DOC items, update docs/STANDARDS.md, then write the status block and run the check (audit SKILL.md steps 3 to 5).

## 1. Read before writing
Gather what the README should say from the project itself:
- **Docs:** the existing README, CLAUDE.md, docs/SPEC.md (purpose, users, key flows), DESIGN.md, and docs/STANDARDS.md (flags, Data inventory, countries served).
- **Code and config:**
  - package manifests and lockfiles, scripts, runtime files (.nvmrc, engines)
  - `.env.example` and the env vars the code reads
  - CI and deploy config, and schema files or migrations
- **Screens:** the latest `.screens/runs/` run, and the verdict of `node "<screens skill>/scripts/needs-run.mjs"`.

## 2. Keep what's good
- **Keep, fix, add:** keep the owner's sections and wording while they're accurate, fix what's wrong (stale versions, counts, routes), and add what's missing. Rules about wording and length apply to new text, not to the owner's.
- **Owner sections outside the standard order:** place each next to the closest section. API references and how-it-works notes go under How it works; conventions and gotchas go under Getting started or a Contributing section. Long reference tables go in `<details>`.
- **Duplicates and long walkthroughs:**
  - When another doc already covers the same thing, replace the README copy with a one-line link.
  - When a walkthrough runs past about 40 lines, move it to a file under docs/ and leave a two-line pointer.
  - Move rather than delete, and list every move and removal in the report.
- **Language:** match the existing README's language. A new README is in English unless the project's docs are in another language.
- **Project rules:** follow the rules in the project's CLAUDE.md (for example, commit-message or attribution rules).

## 3. Sections, in this order
Include only the sections that apply. `../templates/README.template.md` has them all.

| # | Section | Contents | Source |
|---|---|---|---|
| 1 | Title | Name, one sentence on what it does and for whom. Badges only if they carry information (version, license, CI status). | SPEC, manifests |
| 2 | Hero image | The main screen on a phone, a foldable and a tablet (apps with screens). Leave it out until /screens has run. | showcase.mjs |
| 3 | Contents | Links to the sections, for READMEs over about 150 lines | headings |
| 4 | What it does | Who it's for and its status, then 4 to 8 key features in user terms | SPEC key flows |
| 5 | How it works | Architecture diagram; a sequence diagram of the most important flow if it helps; the owner's API or design notes | code, Data inventory |
| 6 | Stack | Table: part, technology, installed version. Don't repeat the prerequisites here. | lockfile, config |
| 7 | Getting started | Prerequisites with versions; install, run, test and build commands; environment variables (name, what it's for, where to get it, never values) | scripts, .env.example |
| 8 | Commands | Only scripts not already shown in Getting started (in `<details>` if long) | package.json |
| 9 | Project structure | Annotated tree, two levels at most | `git ls-files` |
| 10 | Data model | Entity-relationship diagram of the main tables (`database` flag) | schema, migrations |
| 11 | Deployment | Environments table (name, URL, deploys from), how to deploy and roll back, secrets by name, where errors and logs go. Not deployed: how to install, update and remove. | CI, hosting config |
| 12 | Screenshots | The key screens. Leave the section out until /screens has run. | showcase.mjs |
| 13 | Standards status | The generated block (section 7 below) | readme.mjs |
| 14 | Docs and license | Links to SPEC, DESIGN, STANDARDS, changelog, contributing; the license or "none yet" | files present |

**Facts:**
- Versions are what's actually installed: from the lockfile, or the manifest when there's no lockfile.
- Never invent a procedure. If the repo has no rollback steps, say so in the README. Suggest the host's standard command in the report, and mark DOC-07 PARTIAL until the owner confirms it.

## 4. Diagrams
Use Mermaid: GitHub and GitLab draw it, and it diffs like text. One idea per diagram, about 12 boxes at most, and every box must match the code. Never draw something the code doesn't have. Keep each diagram within about one screen: short labels, and edge labels rather than decision diamonds, which take a lot of height. The check warns when a diagram is taller.

- **Architecture** (always): `flowchart LR`. Put users or clients on the left, then the app and API, with data stores as cylinders `[("Database")]`. Label edges with what flows. Use a subgraph for third-party services.
  ```mermaid
  flowchart LR
    user(["Customer<br>phone browser"]) --> web["Web app<br>Next.js"]
    web -- "orders" --> api["API<br>Hono on Workers"]
    api --> db[("D1 database")]
    api --> files[("R2 storage")]
    subgraph services["Third-party services"]
      pay["Stripe"]
      mail["Resend email"]
    end
    api -- "charges" --> pay
    api -- "receipts" --> mail
  ```
- **Main flow** (optional): `sequenceDiagram` for the most important flow in the SPEC, about 8 messages at most.
- **Data model** (`database` flag): `erDiagram` with the main tables, their keys and relations only. Leave out ordinary columns and the audit and log tables, and keep it under about 25 lines.
  ```mermaid
  erDiagram
    RESTAURANT ||--o{ ORDER : receives
    ORDER ||--|{ ORDER_LINE : contains
    ORDER {
      string id PK
      string restaurant_id FK
    }
  ```
- **Deployment** (optional): `flowchart LR` from git push to CI to each environment.
- **Rules:**
  - Put labels with spaces or symbols in quotes (`["..."]`), and use `<br>` for line breaks.
  - Don't set colors or themes, so the diagram follows the reader's light or dark mode.

## 5. Charts
Add a chart only for real, measured numbers, and give their date. The standards status block already has one.
- **Good candidates:**
  - Lighthouse scores per page
  - bundle size per route
  - test coverage per package
- **How:** use Mermaid `pie`, or `xychart-beta` for bars and lines. A small table also works.

## 6. Screenshots
- **Source:** the latest /screens run, if needs-run says NOT NEEDED (the run is newer than every UI change). If it says NEEDED, keep the current images and offer the screens skill.
- **Clean images:** `node "<screens skill>/scripts/showcase.mjs" <run> --screens <key screens> --out docs/images/screens` makes one image per screen without review flags, and prints the Markdown. Use the main screen as the hero image.
- **Safety:** look at every image before using it. Test data only: no real names, emails, phone numbers, payment details, production data or admin URLs.
- **Format:** alt text that says what the screen is; PNG; each image under about 400 KB.
- **No run yet:**
  - Leave out the hero image and the Screenshots section, and put one `<!-- TODO: screenshots after /screens -->` comment where the hero image would go.
  - Mark DOC-05 TODO. This doesn't affect DOC-01.

## 7. Standards status block
After updating docs/STANDARDS.md, run:

```bash
node "<audit skill>/scripts/readme.mjs" status --write README.md
```

- **Placement:** the command replaces the block between the `dev-standards:status` markers, or adds it at the end on the first run; move it above the docs section once.
- **Contents:** a one-line summary and a pie chart, plus a per-checklist table when there's more than one checklist.
- **Public repo:**
  - Add `--public` so the block shows totals only.
  - Don't commit docs/STANDARDS.md while it lists open security failures (DOC-09).
  - Check the repo's visibility with `gh repo view --json visibility`. This read-only call doesn't need asking; without the GitHub CLI, ask.

## 8. Verify
- **Accuracy:** every command, path, version and env var name in the README matches the repo. Reading is enough; run only the project's own quick commands.
- **Check:** `node "<audit skill>/scripts/readme.mjs" check --docs --render` must pass. It checks the README and every file under docs/:
  - links, anchors (also into other Markdown files), images and code blocks
  - secrets (problems), and emails and phone numbers (warnings to judge)
  - every diagram, which it draws

  `--render` loads Mermaid from cdn.jsdelivr.net, so ask before the first run. Without it, run the check without `--render` and mark DOC-08 PARTIAL.

## 9. Style
- **Structure:** one `#` title and `##` sections, with tables for facts and bullets for lists.
- **Length:** paragraphs of three sentences at most. Put long reference lists (every env var, every route, every script) in `<details>`.
- **Wording:** plain words and active voice; no hype, and no emoji unless the project already uses them.
- **Format:**
  - relative links
  - code blocks tagged with their language, with commands that work when pasted
  - dates as YYYY-MM-DD
