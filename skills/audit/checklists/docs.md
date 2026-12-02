# Documentation

The README is the project's front door: someone new should understand what the project is, see how it fits together, and get it running from it alone. Setup and commands are CQ-14 in code-quality.md; these items cover the rest. /audit refreshes the README as part of every default, all or docs run (see `../reference/readme.md`).

### DOC-01 | high | all
**The README says what the project is.** The top of the README gives the name, a one-sentence purpose, who it's for and its current status; key features follow in a short list. (Screenshots are DOC-05.)
- Check: the first screen of README.md against the purpose in docs/SPEC.md.

### DOC-02 | medium | all
**An architecture diagram shows how the parts fit.** A Mermaid diagram shows the main parts (clients, app, API, workers, database, storage) and every third-party service that receives data, and it matches the code and the Data inventory in docs/STANDARDS.md.
- Check: the diagram's boxes against the code's entry points, deploy config and the Data inventory; nothing invented, nothing missing.

### DOC-03 | medium | all
**The stack is listed with versions.** A table names the languages, frameworks, database, hosting and key services, with the versions actually installed: from the lockfile, or the manifest when there is no lockfile.
- Check: the table against lockfiles, package.json, runtime files (.nvmrc, engines, pubspec.yaml) and deploy config.

### DOC-04 | medium | all
**The project structure is mapped.** An annotated tree of the top-level folders (two levels at most) matches the repo and says what each part is for.
- Check: the tree against `git ls-files`; folders that moved or no longer exist.

### DOC-05 | medium | web, mobile
**Screenshots are current and safe.** A hero image of the main screen sits near the top and the key screens appear further down, as images in docs/images/ with alt text. They come from the latest /screens run or the running app, show only test data, and are refreshed when the UI changes.
- Check: image files and their dates against the latest `.screens/runs/` run and UI changes since; the content of each image; alt text.

### DOC-06 | low | database
**The data model is diagrammed.** A Mermaid entity-relationship diagram shows the main tables and how they relate, matching the schema or migrations.
- Check: the diagram against schema files and migrations (tables, keys, relations).

### DOC-07 | medium | all
**Deployment and operations are documented.** The README says where and how the project deploys, which environments exist (local, preview or staging, production), which secrets it needs (names only), how to roll back, and where errors and logs go. For something that isn't deployed, it says how to install, update and remove it instead.
- Check: CI and deploy config, hosting config and env var names against the README. If the repo has no rollback procedure, don't invent one: mark PARTIAL and suggest the host's standard command in the report for the owner to confirm.

### DOC-08 | medium | all
**Docs links work and diagrams render.** In the README and every file under docs/, relative links, anchors and images resolve, code fences are balanced, and every Mermaid diagram parses.
- Check: `node "<audit skill>/scripts/readme.mjs" check --docs --render` (rendering loads Mermaid from cdn.jsdelivr.net, so ask before the first run).

### DOC-09 | critical | all
**Docs leak nothing sensitive.** The README and docs contain no secrets, real customer data, personal emails or phone numbers, internal admin URLs, or screenshots of production data. In a public repo, they carry no details of open security failures: keep docs/STANDARDS.md out of a public repo while it lists any.
- Check: `node "<audit skill>/scripts/readme.mjs" check --docs` (secrets are problems; emails and phone numbers are warnings to judge); repo visibility (`gh repo view --json visibility`); what every screenshot shows.

### DOC-10 | low | all
**The docs are indexed and licensed.** The README links the project's other docs (SPEC, DESIGN, STANDARDS, changelog, contributing notes) where they exist, and states the license, or that there is none yet.
- Check: links to the files in docs/ and the repo root; LICENSE file against the README's license line.
