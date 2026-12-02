# Dev standards (always on)

My defaults for every project. A project's CLAUDE.md or docs/STANDARDS.md can override one by saying so explicitly.

## Project files
- If the project has docs/SPEC.md, DESIGN.md or docs/STANDARDS.md, read the relevant one before related work: SPEC before adding or changing features, DESIGN before any UI work, STANDARDS before security, payments, privacy or launch work.
- If a project has none of them and I ask for feature work, suggest the kickoff skill once per session.
- When a change affects a standards item (a new SDK or third-party service, a new paid API, auth, payments, uploads, AI), update docs/STANDARDS.md: the item's status with evidence, and the Data inventory.
- When a change affects setup, commands, environment variables or how the parts fit together, update README.md in the same change.

## Never
- Put secrets in client code, mobile app bundles, logs or committed files. Server-only keys never go in NEXT_PUBLIC_, VITE_, EXPO_PUBLIC_ or REACT_APP_ variables.
- Make a storage bucket or database table public, or turn off access rules (RLS, security rules), to make something work.
- Invent testimonials, reviews, ratings, user counts, logos or statistics. Use obvious placeholders like [REAL TESTIMONIAL NEEDED].
- Copy logos, images, illustrations or text from a site used as a style reference.
- Add a dependency for something the platform, the standard library or an existing dependency already does, or a second library for the same job (animation, styling, state, dates, HTTP, icons).

## Code
- Match the patterns already in the repo before introducing new ones. Don't refactor what you weren't asked to touch.
- Keep functions and files small and single-purpose; name things for what they are (no data2, temp, utils2).
- No dead code, commented-out code or leftover debug logs. Comments explain why, not what.
- Don't abstract until the third repeat. Handle errors explicitly; never leave a catch block empty.
- When you finish a change, run the project's format, lint, typecheck and test scripts and fix what they report.

## Always
- Check authorization on the server for every route or action that reads or changes user data.
- Rate-limit login/signup and anything that calls a paid API (AI, SMS, email). Cap input size and max_tokens on AI calls.
- Verify webhook signatures and make webhook handlers idempotent.
- Paginate lists that can grow, keep queries out of loops, and index columns you filter or sort on.
- Give every screen that loads data a loading, empty and error state.
- Follow DESIGN.md for UI. With no DESIGN.md, ask me which style I want before designing; don't pick one.
- Meet WCAG AA contrast in every visual style and theme.
