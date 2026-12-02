# {{Project name}}

{{One sentence: what it does and for whom.}}

![version](https://img.shields.io/badge/version-{{1.0.0}}-2563eb) ![license](https://img.shields.io/badge/license-{{MIT}}-16a34a)

<!-- Badges: keep only ones that carry information (version, license, CI status). -->

![{{Main screen}} on a phone, a foldable and a tablet](docs/images/screens/{{screen}}.png)

<!-- No /screens run yet: replace the image line above with a "TODO: screenshots after /screens" comment. -->

## Contents
- [What it does](#what-it-does)
- [How it works](#how-it-works)
- [Stack](#stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Docs](#docs)

## What it does
For {{who}}. {{The problem it solves, in one sentence.}}

- **{{Feature}}:** {{what the user gets}}
- **{{Feature}}:** {{what the user gets}}

## How it works

```mermaid
flowchart LR
  user(["{{User}}"]) --> app["{{App}}<br>{{framework}}"]
  app --> api["{{API}}"]
  api --> db[("{{Database}}")]
  api -- "{{what flows}}" --> service["{{Third-party service}}"]
```

## Stack

| Part | Technology | Version |
|---|---|---|
| {{Frontend}} | {{framework}} | {{version}} |
| {{Database}} | {{database}} | {{version}} |
| {{Hosting}} | {{host}} | |

## Getting started

**Prerequisites:** {{runtime and version}}, {{package manager}}, {{other tools}}.

```bash
{{install command}}
{{copy env example, e.g. cp .env.example .env}}
{{dev command}}
```

| Environment variable | What it's for | Where to get it |
|---|---|---|
| `{{NAME}}` | {{purpose}} | {{dashboard or docs}} |

<details>
<summary>More commands</summary>

| Command | What it does |
|---|---|
| `{{command not shown above}}` | {{what it does}} |
</details>

## Project structure

```text
{{folder}}/      {{what it holds}}
{{folder}}/      {{what it holds}}
```

## Data model

```mermaid
erDiagram
  {{TABLE}} ||--o{ {{OTHER_TABLE}} : {{relation}}
```

## Deployment

| Environment | URL | Deploys from |
|---|---|---|
| Production | {{url}} | {{branch or tag}} |
| {{Staging or preview}} | {{url}} | {{branch}} |

- **Deploy:** {{how}}
- **Roll back:** {{how}}
- **Errors and logs:** {{where}}

## Screenshots

<!-- Leave this section out until /screens has run. -->
![{{Screen}} on a phone, a foldable and a tablet](docs/images/screens/{{screen}}.png)

<!-- dev-standards:status:start -->
<!-- dev-standards:status:end -->

## Docs
- [Spec](docs/SPEC.md): what it does and why
- [Design](DESIGN.md): style and tokens
- [Standards](docs/STANDARDS.md): checklist status with evidence

## License
{{License, or "No license yet: all rights reserved."}}
