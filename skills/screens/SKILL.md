---
name: screens
description: Check how a project's screens look on phones, foldables and tablets without real devices. Screenshots every key screen on a device list (budget and mid-range Android, small and large iPhones, Galaxy Z Fold folded and open, Android and iPad tablets in both orientations) in light, dark and largest-text modes and the user's language, with Playwright for web apps and the iOS Simulator and Android Emulator for native apps; builds side-by-side sheets, reviews them against DESIGN.md and the frontend checklist, and records findings in docs/STANDARDS.md. Use when the user asks how the app looks on mobile, tablets or foldables, wants a responsive or device check, or when /kickoff or /audit says a screens run is needed.
argument-hint: "[quick|default|full] [screen names]"
---

# Screens

`${CLAUDE_SKILL_DIR}` is this skill's folder (if it isn't expanded, it means the folder that contains this SKILL.md).

- Devices and modes: `${CLAUDE_SKILL_DIR}/devices.json`. Sets: quick (4 devices), default (11), full (16).
- Scripts (Node 18+): `${CLAUDE_SKILL_DIR}/scripts/` capture-web.mjs, contact-sheet.mjs, needs-run.mjs
- Native apps: `${CLAUDE_SKILL_DIR}/reference/native.md`. What to look for: `${CLAUDE_SKILL_DIR}/reference/review.md`

Arguments: $ARGUMENTS. A set name becomes `--set`, and screen names become `--screens a,b`. Without a set, the script uses the config's `devices` list, then its `set`, then devices.json's default set; without screen names, every screen in the config.

## Rules
- Only a local server or a staging copy, never production, and only test accounts. capture-web.mjs refuses non-local URLs unless the config has `"allowRemote": true`; set it only after the user confirms the URL is staging.
- Ask before installing anything or starting a server. Never type passwords or other credentials yourself.
- Screenshots stay on this machine in `.screens/runs/` (git-ignored). Don't change app code in this skill.

## 1. Scope
- From the project root, run `node "${CLAUDE_SKILL_DIR}/scripts/needs-run.mjs"` and tell the user its verdict.
- docs/STANDARDS.md flags decide the path: `web` means web capture (step 3); `ios` or `android` means native capture (step 4); both means both. Without that file, use whatever needs-run detected.
- Read the key flows in docs/SPEC.md and the tokens in DESIGN.md.
  - No SPEC: pick key screens from the app's routes or pages.
  - No DESIGN.md: review for consistency between screens and leave FE-01 out.
  - If either is missing, suggest the kickoff skill.

## 2. Project config (first run)
If `.screens/config.json` doesn't exist, draft it from `${CLAUDE_SKILL_DIR}/templates/config.json`:
- `screens`: 4 to 10 key screens. Each needs:
  - `name` (lowercase-with-dashes) and `path`.
  - `"auth": true` for logged-in screens.
  - `waitFor` (a CSS selector or `text=...`) for screens that load data.
  - `"expectStatus": 404` for a deliberate error page.
  - `maxScreens` to capture more than the default 3 screen-heights of a long page.
- `baseUrl`: the local dev server from the project's scripts, or a staging URL the user gives you.
- `locale` and `timezone`: from the "Countries served" line (Honduras: `es-HN`, `America/Tegucigalpa`).
Show it to the user, save it, and add `.screens/runs/` and `.screens/*auth*.json` to .gitignore.

## 3. Web capture
1. If capture-web.mjs says Playwright is missing, show its one-time setup commands (about 1 GB with browsers, in ~/.dev-standards/tools, shared by every project) and run them once the user agrees.
2. Make sure the app answers at `baseUrl`. Ask the user to start it, or start it in the background once they agree.
3. Logged-in screens need a saved test-account session:
   - Ask the user to run `node "<tools>/node_modules/playwright/cli.js" codegen --save-storage .screens/auth.json <baseUrl><login path>`. The tools folder is the one in the setup message.
   - They sign in with a test account in the window that opens, then close it.
   - If there's no test account, run anyway: logged-in screens are skipped and reported as not captured.
4. Run `node "${CLAUDE_SKILL_DIR}/scripts/capture-web.mjs"` with the arguments. It prints:
   - progress for each device and the run folder
   - grouped automatic flags: sideways scrolling (with its cause and the worst device and mode), low-contrast text, pages that stay light in dark mode, cut-off or spilling text, text that ignores the larger text setting, failed loads and console errors

## 4. Native capture
Follow `reference/native.md`: check the tools, start the simulators and emulators for the set, install the app, capture each screen in each mode into `<run>/<screen>/<mode>/<device>.png`, then run `node "${CLAUDE_SKILL_DIR}/scripts/contact-sheet.mjs" <run>`.

## 5. Review
- Look at every sheet in `<run>/composites/`, one per screen, mode and size group. Use `reference/review.md`.
- Treat the automatic flags as leads: confirm each on the screenshots, and open the full-length shot (`<run>/<screen>/<mode>/<device>.png`) before reporting anything doubtful.

## 6. Record and report
- If there's no docs/STANDARDS.md, report in chat only and suggest the kickoff skill.
- Otherwise, update docs/STANDARDS.md:
  - Update the rows that apply: FE-01, FE-03, FE-04, FE-06, FE-07, FE-10, FE-11, FE-12 and FE-13.
  - A run can PASS an item only for what screenshots show (layout, contrast, text size, language, dark mode).
    - FE-04 (loading, empty and error states) and FE-06 (tap target size) also need code checks. Without them, mark PASS findings PARTIAL and say what's left for /audit.
    - A FAIL from screenshots is final.
  - Write evidence and the fix in the "Evidence / fix" column, like `screens 2026-11-30: home scrolls sideways on 360-px phones (div.promo); fix: max-width 100%`. Put the run date in "Checked".
  - Set `Last screens run: <date> at <commit> (web: 11 devices, 3 modes, 6 screens)`. Date and commit come from manifest.json; leave out "at <commit>" if there's none. Add "<names> not captured: no test login" when screens were skipped.
- In chat:
  - Problems, worst first: screen, affected devices and modes, screenshot path, likely fix.
  - The path to `<run>/index.html`, where the user can browse every shot.
- Offer to fix the worst problems one at a time, then re-run on just those screens (`--screens name`) to confirm each fix.
- Offer to refresh the README's screenshots once the screens look right. `node "${CLAUDE_SKILL_DIR}/scripts/showcase.mjs" <run> --screens <key screens>` makes clean images in docs/images/screens/ (a phone, the open foldable and a tablet, without review flags) and prints the Markdown to paste in. Use only shots with test data.
