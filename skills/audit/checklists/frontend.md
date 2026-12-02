# Frontend

Applies to projects with a user interface. Style decisions live in the project's DESIGN.md; these items check the result. A recent /screens run (newer than the last UI change) is the best evidence for the items that depend on how screens look: FE-01, FE-03, FE-04, FE-06, FE-07, FE-10, FE-11, FE-12 and FE-13.

### FE-01 | high | web, mobile
**DESIGN.md exists and the UI follows it.** One visual style; colors, type, radius and spacing come from tokens (theme, Tailwind config or CSS variables), not scattered one-off values.
- Check: DESIGN.md is present; count hard-coded hex colors and pixel font sizes in components compared with token usage.

### FE-02 | high | web, mobile
**One animation library per codebase, used politely.** Each codebase uses only the library DESIGN.md names for it (or CSS only); animations use transform and opacity; the reduce-motion setting (`prefers-reduced-motion` or the OS equivalent) is respected.
- Check: each codebase's dependencies for `motion`/`framer-motion`, `gsap`, `animejs`, `@react-spring/*`, `lottie-*`, `react-native-reanimated`. More than one in the same codebase is a FAIL unless DESIGN.md explains why. Search for reduced-motion handling.

### FE-03 | critical | web, mobile
**Text is readable.** WCAG AA contrast in every theme: 4.5:1 for body text, 3:1 for large text, icons and input borders. Glass, neumorphic and gradient styles are the usual failures.
- Check: compute contrast for the token pairs (text on background, surface and primary); run axe or Lighthouse accessibility if available.

### FE-04 | high | web, mobile
**Every data screen has loading, empty and error states.** Forms show errors next to the field, keep the user's input when something fails, and block double submits.
- Check: components that fetch data render all three states; form submit handlers.

### FE-05 | high | web
**Keyboard and screen-reader basics work.** Interactive elements are real buttons and links, reachable by keyboard, with a visible focus style; images have `alt`; inputs have labels; one `h1` per page; `<html lang>` is set.
- Check: `onClick` on `div`/`span`; `outline: none` with no replacement; `<img>` without alt; inputs without labels; eslint-plugin-jsx-a11y if it's configured.

### FE-06 | high | web
**It works on a phone.** No horizontal scrolling at 360 px wide; tap targets at least 44×44 px; full-height sections use `dvh`/`svh` instead of `100vh`; input text is at least 16 px (stops iOS from zooming in).
- Check: fixed widths, `100vh`, small input font sizes; a mobile viewport in a browser tool if one is available.

### FE-07 | medium | web, mobile
**No dead ends or leftovers.** No links to pages that don't exist, no `href="#"`, no lorem ipsum or placeholder images on shipped screens; 404 and error pages exist and match the design.
- Check: search for `href="#"`, "lorem" and placeholder image hosts; compare links with routes; custom 404 and error page files.

### FE-08 | medium | web
**Fonts load fast and stay few.** At most two font families; fonts are self-hosted or loaded through the framework's font loader with `font-display: swap`, and licensed for web use (LEG-14).
- Check: font imports and CSS.

### FE-09 | medium | web, mobile
**Brand basics are in place.** Favicon and app icons at the required sizes, a consistent page-title pattern, and one icon set used everywhere.
- Check: favicon, web manifest and app icon files; more than one icon package in the dependencies.

### FE-10 | low | web, mobile
**Dark mode is either finished or not offered.** If there's a theme toggle or `prefers-color-scheme` support, every screen and logo works in both themes, with contrast rechecked (FE-03).
- Check: theme handling; dark logos or images on transparent backgrounds.

### FE-11 | high | web, mobile
**Large text doesn't break screens.** At the largest text setting (iOS's largest accessibility size, Android's 200% font size, or text zoom at 200% in a browser), every key screen stays usable: no clipped or overlapping text, buttons still reachable, nothing hidden behind fixed headers or bottom bars. Text is sized in rem or em on the web, or with scalable text styles in native apps, so it follows the user's setting.
- Check: the largest-text shots of the latest /screens run and its "clipped text" and "ignores size setting" flags; px font sizes on html, body or text components; fixed heights on boxes that hold text; `allowFontScaling={false}` or a `maxFontSizeMultiplier` under 1.5 (React Native); text-scale clamps (Flutter).

### FE-12 | medium | web, mobile
**Every language the app ships is complete.** No user-facing text sits outside the translation system or stays in another language (in a Spanish app: no "Submit", "Loading..." or default English error messages). Dates, numbers and money use the user's locale, such as `30/11/2026` and `L 1,250.00` for Honduras. Layouts still fit the longest translation. In a single-language app, all text is in that language, including errors, emails and permission prompts.
- Check: translation files compared key by key; user-facing strings in components outside the translation call; dates and money formatted without `Intl` or the locale; the light shots of the latest /screens run for leftover English and wrong formats.

### FE-13 | high | web, mobile
**Layouts adapt to every screen size.** Key screens work on small phones (360 px wide and under), on foldables both folded and open, and on tablets in portrait and landscape: no sideways scrolling, no phone layout stretched edge to edge on wide screens, and extra space used sensibly (columns, a wider max width, side panels). Native apps keep their state (form input, scroll position, current screen) when rotated, folded or unfolded.
- Check: the latest /screens run, meaning its "scrolls sideways" flags and the foldable and tablet sheets; breakpoints and fixed widths in styles; native: rotation and fold handling, orientation and tablet settings in the app config (`supportsTablet`, `orientation`).
