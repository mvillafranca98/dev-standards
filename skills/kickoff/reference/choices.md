# Choices for kickoff

Suggest one option and let the user change it. Edit this file to change your defaults.

## Default stacks
| Platforms | Default |
|---|---|
| Web app | Next.js (App Router) + TypeScript + Tailwind, Supabase (Postgres, auth, storage), Vercel; Stripe for payments |
| iOS / Android | Expo (React Native) + TypeScript, Supabase; RevenueCat for in-app purchases; EAS Build and EAS Update |
| Web + mobile | Next.js for the website and the signed-in web app, Expo for iOS and Android, one shared Supabase project; Stripe on the web, RevenueCat in the app |
| Marketing site only | Astro, or Next.js static export, on Vercel or Netlify |

## Default providers
| Need | Default |
|---|---|
| AI | Claude through the Anthropic API |
| Email | Resend (or Postmark) |
| Product analytics | PostHog |
| Error reporting | Sentry |

## Code-quality tooling
| Stack | Format and lint | Types | Dead code | Hooks and CI |
|---|---|---|---|---|
| TypeScript / JavaScript | Biome (one tool for both), or ESLint with typescript-eslint's strict type-checked config plus Prettier | `strict` and `noUncheckedIndexedAccess` | knip | lefthook (or husky with lint-staged) before commit; CI runs format check, lint, typecheck and tests on every pull request |
| Python | Ruff (lint and format) | mypy or pyright | vulture | pre-commit; the same checks in CI |
| Flutter / Dart | `dart format` plus very_good_analysis or flutter_lints | sound null safety | `dart fix` | the same checks in CI |

Add a Claude Code hook that runs the formatter on each file right after Claude edits it, so formatting never drifts.

## Visual styles
Offer the four families that fit the product best; "Other" covers the fifth.

| Family | Styles | Good for | Watch out for |
|---|---|---|---|
| Minimal / flat | minimalism, flat, Swiss | SaaS, tools, dashboards | Can look generic: needs one strong accent and real typography |
| Glass | glassmorphism, liquid glass | consumer apps, media, iOS feel | Text contrast on blurred backgrounds; blur is slow on low-end phones; needs a solid fallback |
| Soft 3D | neumorphism, claymorphism, skeuomorphism | playful consumer apps, kids, games | Neumorphic buttons and inputs usually fail contrast: use it for decoration, not controls |
| Bold | brutalism, neo-brutalism, maximalism | portfolios, creative brands, launches | Readability and hierarchy; heavy assets hurt performance |
| Spatial | spatial UI, depth, 3D | showcases, visionOS-style apps | Performance and motion sickness; must respect reduced motion |

Every style must meet WCAG AA contrast (4.5:1 body text, 3:1 large text and controls), show visible focus, and respect reduced motion.

## Animation: exactly one per codebase
A web + mobile project has two codebases, for example Motion (or plain CSS) on the website and Reanimated in the Expo app. Record both in DESIGN.md.

| Library | Pick it when | Notes |
|---|---|---|
| CSS transitions / View Transitions API | Hovers, simple enter/exit, page transitions | No JavaScript; start here |
| Motion (motion.dev, formerly Framer Motion) | React or Vue UI: layout animations, gestures, enter/exit | Default for React web apps |
| GSAP | Scroll-driven storytelling, complex timelines, marketing pages | Free including all plugins since 2025; its own license, not open source |
| Anime.js | Plain JavaScript sites that need timelines | Lightweight |
| react-spring | Physics-based feel in React | Smaller community; only with a reason |
| Reanimated (React Native) | Mobile apps built with Expo or React Native | The standard for React Native |
| Flutter's built-in animations | Flutter apps | No library needed |

Aceternity UI is copy-paste React components built on Tailwind and Motion. It's fine for one hero section, but it's a recognizable template look if overused, and it counts as Motion: don't add a second library for it.

## Borrowing a reference site's look
1. Get a screenshot (the user can paste one) or open the URL in a browser tool.
2. Pull out the palette (5 to 8 colors with roles), type scale (families, sizes, weights), corner radius, spacing unit, shadow style and density.
3. Write them as tokens in DESIGN.md. Swap licensed fonts for free equivalents.
4. Never ship their logos, images, illustrations, icons or copy.

For inspiration, github.com/VoltAgent/awesome-design-md collects DESIGN.md files for well-known products. Use them as examples of the format, not as a brand to clone; some entries contradict themselves.
