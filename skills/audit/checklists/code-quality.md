# Code quality

How the code is written and kept tidy. Tools enforce most of it, so the audit mostly checks that the tools are in place and that nobody can skip them, then looks at what tools can't judge. Match the project's existing patterns before "improving" them, and don't refactor for its own sake.

### CQ-01 | high | all
**A formatter runs automatically and the code is formatted.** One formatter (Biome, Prettier, Ruff, dart format, gofmt...) is configured in the repo, runs on save or before commit, and CI fails when files aren't formatted.
- Check: formatter config and scripts in `package.json` or `pyproject.toml`; a format check in CI (`biome ci`, `prettier --check`, `ruff format --check`); run that check locally if it's already installed.

### CQ-02 | high | all
**A strict linter passes with zero warnings.** The linter uses a strict preset (e.g. Biome's recommended rules, typescript-eslint's strict type-checked config, or a broad Ruff rule set), warnings aren't ignored, and CI runs it. Every rule switched off inline says why.
- Check: linter config and preset; the lint step in CI; `eslint-disable`, `biome-ignore` and `noqa` comments with no reason; run the project's own lint script.

### CQ-03 | high | all
**Types are strict.** TypeScript has `strict: true` and `noUncheckedIndexedAccess`, there's no `any` or `@ts-ignore` without a comment, and typechecking runs in CI. Python has type hints checked by mypy or pyright.
- Check: tsconfig or pyproject settings; count unexplained `any`, `as any`, `@ts-ignore` and `@ts-expect-error`; the typecheck step in CI. Plain JavaScript with `checkJs` or JSDoc types is PARTIAL; with neither, it's a FAIL unless the project records why.

### CQ-04 | medium | all
**There's no dead code.** No unused files, exports, dependencies or feature flags; no commented-out blocks of code; no leftover debug logging.
- Check: `npx knip` (JS/TS) if the user agrees, or the project's own script; search for large commented-out blocks, and for `console.log` or `print(` used for debugging outside the logging utilities.

### CQ-05 | medium | all
**Files and functions stay small and focused.** Each does one job. Guideline: files under about 400 lines and functions under about 60; anything bigger has a reason.
- Check: list the largest source files and longest functions. Over 400 lines per file or 60 per function is PARTIAL; over 800 or 120 is a FAIL. Generated files don't count.

### CQ-06 | medium | all
**The folder structure is consistent and predictable.** Code is grouped the same way throughout (by feature or by layer, not a mix), so a new developer can guess where something lives, and CLAUDE.md or the README describes the layout.
- Check: the layout of the source folders; similar things organized in different ways; whether the layout is written down.

### CQ-07 | medium | all
**Names say what things are.** Files, functions and variables follow one naming convention; there are no vague names (`data2`, `temp`, `handleStuff`, `utils2.ts`); booleans read as questions (`isActive`, `hasAccess`).
- Check: sample the main modules for mixed casing, vague names, and the same kind of thing named different ways.

### CQ-08 | medium | all
**Errors are handled one consistent way.** One pattern for API errors and the messages users see; no empty `catch` blocks or ignored promise failures; failures are logged with enough context to debug.
- Check: search for empty catches (`catch {}`, `catch (e) {}`, `.catch(() => {})`) and promises that are neither awaited nor caught; compare error handling across routes.

### CQ-09 | medium | all
**Configuration is checked at startup.** Required environment variables are validated once (e.g. with a zod schema), so a missing value fails fast with a clear message, and `.env.example` lists every variable the code uses.
- Check: scattered `process.env.X!` reads; a config module with validation; `.env.example` compared with the variables used in code.

### CQ-10 | high | all
**Core logic has tests, and they run in CI.** The rules that matter most (money, permissions, data changes) have unit or integration tests, and the test command runs in CI and must pass before merging.
- Check: test files for the core modules; the test script; the CI step that runs it.

### CQ-11 | high | all
**Checks block bad merges and deploys.** CI runs the format check, lint, typecheck and tests on every pull request; deploys run only after those pass; a failed deploy fails the pipeline visibly.
- Check: CI workflow files; deploy jobs that skip checks or hide failures (`|| true`, `continue-on-error: true`).

### CQ-12 | low | all
**Dependencies are current and there's one way to install them.** Frameworks aren't more than a major version behind without a reason, one lockfile is committed, and one package manager is used.
- Check: lockfiles present (more than one kind is a FAIL); `npm outdated` or the equivalent if the user agrees, since it uses the network.

### CQ-13 | low | all
**Comments explain why, not what.** No comments that just restate the code; tricky decisions and workarounds carry a short reason; every TODO has an owner or an issue link.
- Check: sample files for narrating comments; count TODO and FIXME comments with no reference.

### CQ-14 | medium | all
**A new developer can get it running from the README.** Setup, environment variables, scripts and deploy steps are written down and still match the code.
- Check: README sections compared with `package.json` scripts, `.env.example` and deploy config.
