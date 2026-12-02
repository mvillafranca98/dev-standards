# {{Project name}}: standards status

Written by the dev-standards kickoff skill and kept current by the audit skill.

Status values:
- **TODO:** not checked yet, or couldn't be checked this time (say why)
- **PASS:** met, with evidence
- **FAIL:** the main requirement isn't met
- **PARTIAL:** the main requirement is met, but a secondary part isn't
- **MANUAL:** only you can do or verify it
- **N/A:** doesn't apply, or the thing it governs doesn't exist yet (say which)

## Profile
Last audit: never
Last screens run: never
Countries served: {{countries where users are}}

| Flag | On | Meaning | Note |
|---|---|---|---|
| web | {{yes/no}} | Website or web app | |
| ios | {{yes/no}} | App on the Apple App Store | |
| android | {{yes/no}} | App on Google Play | |
| external-users | {{yes/no}} | People outside your team use it or send it their data (customers, visitors, leads). No for a personal or internal-only tool | |
| accounts | {{yes/no}} | Anyone logs in, including staff-only admin logins | |
| public-signup | {{yes/no}} | Anyone outside your team can create an account (staff-only logins don't count) | |
| database | {{yes/no}} | Stores data in a database | |
| uploads | {{yes/no}} | Users upload files | |
| payments | {{yes/no}} | Takes money, including in-app purchases | |
| subscriptions | {{yes/no}} | Recurring billing or auto-renewal | |
| ai | {{yes/no}} | Calls an AI model API | |
| ai-chat | {{yes/no}} | Users send free-form messages to an AI | |
| ai-companion | {{yes/no}} | The AI acts as a friend, partner or character, or offers emotional support across conversations. Customer-service, productivity and technical-help bots don't count | |
| ai-media | {{yes/no}} | Generates images, audio or video | |
| email | {{yes/no}} | Sends email, including sign-up and password-reset emails | |
| messaging | {{yes/no}} | Sends SMS or WhatsApp messages (usually paid per message) | |
| scraping | {{yes/no}} | Collects data from other websites or looks up people's contact details (scraping, lead generation) | |
| health | {{yes/no}} | Stores or processes health information about people (records, symptoms, prescriptions, appointments, lab files, wellness data) | |
| public-pages | {{yes/no}} | Public pages meant to rank in search | |
| eu | {{yes/no}} | Users in the EU or UK | |
| minors | {{yes/no}} | Users under 18 are allowed (an 18+ minimum checked at signup counts as no) | |

## Data inventory
Every service that receives user data, including hosting, database and auth providers. It must match the privacy policy (LEG-02).

| Service | Used for | Data it receives | In privacy policy |
|---|---|---|---|

## Status

| ID | Sev | Item | Status | Evidence / fix | Checked |
|---|---|---|---|---|---|
