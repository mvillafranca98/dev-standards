---
name: kickoff
description: Set up a project with the user's dev standards. Runs a short interview (what the app is, platforms, features, visual style), then writes CLAUDE.md, docs/SPEC.md, DESIGN.md and docs/STANDARDS.md listing only the checklist items that apply (plus docs/MARKETING.md for public-facing products). Use when the user starts a new project, asks to kick off or set up a project with their standards, or when a project being worked on has no docs/STANDARDS.md.
argument-hint: "[one-line description of the project]"
---

# Kickoff

Capture what the standards need to know about this project in one short interview, then write the project files. `${CLAUDE_SKILL_DIR}` is this skill's folder (if it isn't expanded, it means the folder that contains this SKILL.md).

- Templates: `${CLAUDE_SKILL_DIR}/templates/`
- Stack, style and animation options: `${CLAUDE_SKILL_DIR}/reference/choices.md`
- Checklists: `${CLAUDE_SKILL_DIR}/../audit/checklists/`. Each item starts `### ID | severity | applies-to`.
- Helper (needs Node): `node "${CLAUDE_SKILL_DIR}/../audit/scripts/checklist.mjs"`

The user's description, if given: $ARGUMENTS

## 1. Look before asking
- If there's code, detect the stack and features from manifests, config and imports: framework, database or ORM, auth, payments (Stripe, RevenueCat, StoreKit, Play Billing), AI SDKs, email, file storage, analytics and crash reporting, mobile (Expo, React Native, Flutter, native folders), hosting. Pre-fill answers from this; only ask what the code can't tell you.
- If CLAUDE.md, docs/SPEC.md, DESIGN.md, docs/STANDARDS.md or docs/MARKETING.md exist, read them and merge. Never replace a file wholesale; show what you'd change.

## 2. Interview: at most 3 rounds
Use your question tool with multiple-choice options when you have one. Skip anything already known.
1. **Product:** what it is in one sentence and who it's for; the countries its users are in (this decides which laws apply); platforms (web, iOS, Android); stage (idea, building, live).
2. **Features** (these become the flags in the STANDARDS template's Profile table, whose Meaning column defines each one): who uses it (only you or your team, or outside people such as customers, visitors or leads), accounts (and whether anyone can sign up, or only your team), database, file uploads, payments, subscriptions, AI, sends email, sends SMS or WhatsApp messages, collects data from other sites or finds contact details (scraping, lead generation), stores health or medical information, public pages that should rank in search, users in the EU or UK, users under 18 allowed.
   - If there's AI, ask which kinds: free-form chat; a companion (a friend, partner or character, or emotional support across conversations; a task or productivity coach that remembers preferences is not one); generated images, audio or video. Say why: companion chatbots bring in specific laws (AI-05).
3. **Look and stack:** a visual style family (choices.md lists five; offer the four that fit best, since "Other" covers the rest), then narrow to one style; a reference site or screenshot if they have one; confirm one animation library per codebase; for new projects, propose the default stack and providers from choices.md (including AI and email providers when those flags are on) and confirm them.

## 3. Write the files
Fill every `{{placeholder}}`. Write TODO where something is unknown. Never invent facts, users, metrics or testimonials.
1. `CLAUDE.md` from `CLAUDE.template.md`. A new one stays under 60 lines. An existing CLAUDE.md holds the project's own rules: only add the sections it's missing, and never shorten, reword or remove what's there. With no code yet, leave Commands as TODO and fill them in after scaffolding.
2. `docs/SPEC.md` from `SPEC.template.md`. For a new idea, draft 3 to 7 v1 features with testable acceptance criteria, marked draft.
3. `DESIGN.md` from `DESIGN.template.md`. Pick tokens for the chosen style and check that text/background pairs meet WCAG AA (compute the ratios). From a reference site or screenshot, take only palette, type scale, radius and spacing; never copy its logos, images, illustrations or text.
4. `docs/STANDARDS.md` from `STANDARDS.template.md`:
   - Set every flag to yes or no. When a flag is a judgment call, say why in the Note column.
   - Fill the Data inventory with the services the chosen stack will use, marked (planned).
   - Fill the Status table with every item that applies, status TODO. With Node: save the file with the flags set, then from the project root run `node "${CLAUDE_SKILL_DIR}/../audit/scripts/checklist.mjs" rows --from docs/STANDARDS.md` and append its output below the table's header and separator rows. Without Node: filter the checklists yourself. applies-to is `all`, or flags where `,` means any of and `+` means all of; `mobile` means ios or android.
5. `docs/MARKETING.md` from `MARKETING.template.md`, only when public-pages is on or it's a store app. Fill what you know; leave the rest TODO.
6. Code-quality tooling: note what the project already has (formatter, strict linter, strict types, dead-code check, pre-commit hook, CI checks). For whatever is missing, propose the defaults for its stack from choices.md, and offer to set them up once the user has reviewed the files, together with a Claude Code hook that formats each file right after Claude edits it (the update-config skill adds hooks to `.claude/settings.json`). Don't install anything without a yes.
7. `README.md`: if it's missing or only a stub, create it from `${CLAUDE_SKILL_DIR}/../audit/templates/README.template.md` with what's known now (purpose, features, stack, setup commands) and leave the rest as TODO comments. Never replace an existing README; the audit skill completes it, following `${CLAUDE_SKILL_DIR}/../audit/reference/readme.md`.

## 4. Finish
- Summarize: flags that are on, the number of applicable items per checklist, and the critical items that shape how the app is built (security, privacy, payments, AI safety). Launch-only items can wait.
- Screens: with the flags saved, run `node "${CLAUDE_SKILL_DIR}/../screens/scripts/needs-run.mjs"` from the project root and include its verdict, which starts with NEEDED, NOT NEEDED or N/A. If it says NEEDED, offer the screens skill: it checks the key screens on phones, foldables and tablets. It needs the app running locally or on staging.
- If there's existing code, offer to run the audit skill now.
- Suggest committing the new files on a branch, following the project's own commit rules (some projects forbid AI co-author lines).
