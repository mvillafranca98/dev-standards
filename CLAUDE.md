# dev-standards repo

This repo holds my cross-project standards. It is linked into ~/.claude, so edits apply to every project immediately.

- `global/`: always-on rules. Every .md file here loads in every session, so keep the folder to rule files only, under ~40 lines total.
- `skills/kickoff`, `skills/audit`, `skills/screens`: the three skills. Keep each SKILL.md short; put detail in reference files.
- `skills/screens/devices.json`: device sets and modes. `web` values must be device names in the Playwright version pinned in `skills/screens/scripts/playwright.mjs`; new skills need the installer re-run to get linked.
- `skills/audit/reference/readme.md`, `skills/audit/scripts/readme.mjs`: how the audit writes project READMEs, and the status block and checks it uses. This repo's own README follows the same guide: after editing it, run `node skills/audit/scripts/readme.mjs check --docs --render`.
- `skills/audit/checklists/`: each item is `### ID | severity | applies-to`, then a bold pass/fail statement, then a `- Check:` line. IDs are permanent: never renumber or reuse one.
- Flags used in applies-to are defined in the Profile table of `skills/kickoff/templates/STANDARDS.template.md`.
- After editing checklists or flags, run `node skills/audit/scripts/checklist.mjs validate`.
- Legal, AI and app-store facts carry a date; re-verify them every 6 months.
- When behavior changes, bump the version in `.claude-plugin/plugin.json` and add a line to the changelog in ROADMAP.md.
