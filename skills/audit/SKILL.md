---
name: audit
description: Audit the current project against the user's dev-standards checklists (security, performance, code quality, documentation, legal and privacy, health data, AI features, frontend, marketing and SEO, launch, mobile launch). Checks only the items that apply to this project, records evidence in docs/STANDARDS.md, brings README.md up to date (purpose, architecture and data diagrams, stack, setup, structure, deployment, screenshots, a standards status chart), and reports failures worst-first with fixes. Use when the user asks to audit a project, check whether their requirements or standards were applied, review a project against their checklist, update or document the README, or prepare for launch.
argument-hint: "[area or item IDs] e.g. legal | quality | docs | health | launch | all | SEC-01 SEC-04"
---

# Audit

Scope: $ARGUMENTS

`${CLAUDE_SKILL_DIR}` is this skill's folder (if it isn't expanded, it means the folder that contains this SKILL.md).

| Scope | Checklists in `${CLAUDE_SKILL_DIR}/checklists/` | `--area` value |
|---|---|---|
| (empty) | everything except launch.md and launch-mobile.md | `default` |
| all | every checklist | `all` |
| security, performance, quality, docs, legal, health, ai, frontend, marketing | security.md, performance.md, code-quality.md, docs.md, legal-privacy.md, health-data.md, ai-features.md, frontend.md, marketing-seo.md | the same word |
| launch | launch.md and security.md, plus launch-mobile.md for iOS/Android apps | `launch` |
| mobile | launch-mobile.md | `mobile` |
| item IDs, e.g. SEC-04 | only those items | none |

Each item is `### ID | severity | applies-to`, then a bold pass/fail statement, then `- Check:` hints. applies-to is `all`, or flags where `,` means any of and `+` means all of; `mobile` means ios or android. List the items that apply (needs Node), from the project root: `node "${CLAUDE_SKILL_DIR}/scripts/checklist.mjs" rows --from docs/STANDARDS.md --area <value from the table>`.

## 1. Profile
- Read docs/STANDARDS.md. If it's missing, infer the flags from the code, confirm them with the user in one question, and create the file from `${CLAUDE_SKILL_DIR}/../kickoff/templates/STANDARDS.template.md`. Write assumptions in the Note column (the On column stays plain `yes` or `no`).
- If the code shows a feature the profile lacks (a Stripe SDK while payments is off), turn the flag on and say so.
- Screens: run `node "${CLAUDE_SKILL_DIR}/../screens/scripts/needs-run.mjs"` from the project root and keep its verdict (NEEDED, NOT NEEDED or N/A) for steps 2 and 3 and the report.

## 2. Check each item in scope
Statuses are defined at the top of the STANDARDS template. Rules:
- PASS needs evidence: a file:line, a config value, or command output. No evidence, no PASS.
- FAIL when the main requirement isn't met; PARTIAL when it is but a secondary part isn't.
- Something missing: if the item governs a thing the project doesn't have yet (images, analytics, forms, caching), it's N/A, "not present yet". If the item requires the thing to exist (a privacy policy, account deletion, a sitemap, a signup flow), its absence is a FAIL.
- MANUAL only when the code has what's needed and a human must verify it or act outside the code (store consoles, DNS, provider dashboards).
- Couldn't check (a command needs the network, a lockfile is missing): leave TODO and say why.
- Laws cited in items are mostly US, EU or UK. When the "Countries served" line doesn't include them, still check the item, but write "best practice here, not a legal requirement" in the evidence instead of calling it a legal violation. The top of legal-privacy.md covers Honduras.
- Re-check every PASS and N/A item from earlier audits, because code changes and features get added. Keep MANUAL items the user confirmed (with the date) unless the code contradicts them.
- Items about how screens look (FE-01, FE-03, FE-04, FE-06, FE-07, FE-10, FE-11, FE-12, FE-13): when the screens verdict is NOT NEEDED, use the latest `.screens/runs/*/manifest.json` and its sheets as evidence. When it's NEEDED, decide from the code where you can (a fixed 420px width is a FAIL), otherwise leave the item TODO with "needs /screens".
- Documentation items (DOC-01 to DOC-10) describe the README as step 3 leaves it, so grade them after step 3. Cite README evidence by section heading (README "Stack"), not line numbers: the status block shifts lines.
- Read code and config first. Run only fast, local, read-only commands: search, the package manager's audit, the project's own format-check, lint, typecheck and test scripts. Ask before installing tools, starting servers or calling external services.
- Never commit, push, deploy, or run migrations or scripts against a remote or production environment. The user reviews the changed files and commits them.
- On large projects (more than about 50 source files) with three or more checklists in scope, dispatch one subagent per checklist in parallel. Give each the checklist path, the flags and these rules, and ask for rows back (ID, status, evidence, fix), not file contents. With fewer checklists, do the work yourself.
- Don't change code or config. The audit edits only documentation: README.md, files under docs/ (including docs/STANDARDS.md) and images under docs/images/.

## 3. Update the README
Default, all or docs scope only. Bring README.md up to date following `${CLAUDE_SKILL_DIR}/reference/readme.md`, starting from `${CLAUDE_SKILL_DIR}/templates/README.template.md` when there's no README.
- **What to write:** purpose and features, an architecture diagram, the stack, setup and environment variables, the project structure, a data-model diagram (database flag), deployment, and screenshots. Verify every command, path and name against the repo.
- **Screenshots:** if the screens verdict is NOT NEEDED, make clean images from the latest run: `node "${CLAUDE_SKILL_DIR}/../screens/scripts/showcase.mjs" <run> --screens <key screens> --out docs/images/screens`. If it's NEEDED, keep the current images (or leave the TODO comment) and say a /screens run would refresh them.
- **Then grade** the DOC items against the README you just wrote.

## 4. Update docs/STANDARDS.md
- For each item in scope: status, short evidence and fix (file:line, or the README section heading; one line), today's date. Add rows for items that now apply; mark items that no longer apply N/A.
- Rebuild the Data inventory from what the code sends to third parties, plus the infrastructure that holds user data (hosting, database, auth) from config.
- Set "Last audit" to today's date and the scope.

## 5. Status block and final check
Every scope:
1. Write the status block: `node "${CLAUDE_SKILL_DIR}/scripts/readme.mjs" status --write README.md`. Add `--public` for a public repo (visibility: `gh repo view --json visibility`; this read-only call doesn't need asking).
2. Default, all or docs scope: run `node "${CLAUDE_SKILL_DIR}/scripts/readme.mjs" check --docs --render`. Fix what it reports and run it again until it passes, then record the result as DOC-08's evidence. `--render` loads Mermaid from cdn.jsdelivr.net, so ask before the first run; without it, run the check without `--render` and mark DOC-08 PARTIAL.

## 6. Report in chat
1. Counts per checklist: pass, fail, partial, manual, n/a, todo. They should add up to the items in scope.
2. Every critical and high FAIL or PARTIAL on its own line: ID, what's wrong, where (file:line), the fix.
3. Medium and low FAIL or PARTIAL items grouped on one line each by checklist (IDs and a few words); details are in docs/STANDARDS.md.
4. MANUAL items as a to-do list for the user.
5. README: the sections added, updated or removed, and what's still TODO (for example, screenshots waiting on /screens).
6. Screens: the verdict and its reason. If it's NEEDED, offer the screens skill (key screens on phones, foldables and tablets; it needs the app running locally or on staging).
7. For launch or all scope, remind the user to also run the built-in /security-review.
8. Offer to fix the critical and high items one at a time, re-checking each after the fix.
