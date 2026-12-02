---
name: "{{Project name}}"
description: "{{The feel in one line, e.g. calm and minimal with one warm accent}}"
colors:
  primary: "{{#hex}}"      # main actions and links
  on-primary: "{{#hex}}"   # text and icons on primary (4.5:1)
  secondary: "{{#hex}}"    # secondary buttons, tags, quieter UI
  accent: "{{#hex}}"       # highlights, used sparingly
  background: "{{#hex}}"   # page background
  surface: "{{#hex}}"      # cards, sheets, inputs
  text: "{{#hex}}"         # body text (4.5:1 on background and surface)
  text-muted: "{{#hex}}"   # secondary text (still 4.5:1)
  border: "{{#hex}}"       # input and control borders (3:1)
  divider: "{{#hex}}"      # subtle separators (decorative, no contrast rule)
  error: "{{#hex}}"
  success: "{{#hex}}"
typography:
  display:
    fontFamily: "{{heading font}}"
    fontSize: 3rem
    fontWeight: 700
    lineHeight: 1.1
  h1:
    fontFamily: "{{heading font}}"
    fontSize: 2.25rem
    fontWeight: 700
    lineHeight: 1.2
  h2:
    fontFamily: "{{heading font}}"
    fontSize: 1.5rem
    fontWeight: 600
    lineHeight: 1.3
  body-md:
    fontFamily: "{{body font}}"
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: "{{body font}}"
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "{{body font}}"
    fontSize: 0.875rem
    fontWeight: 600
    lineHeight: 1.2
rounded:
  sm: 4px
  md: 8px
  lg: 16px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: 12px 20px
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: 12px 20px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 10px 12px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
---

## Overview
- **Style:** {{style, e.g. glassmorphism}}. {{Why it fits the product and its users.}}
- **Feel:** {{three adjectives}}
- **Themes:** {{light only | light and dark}}
- **Motion:** {{one library per codebase, e.g. Motion on the website, Reanimated in the app}}. Nothing else. Animate transform and opacity, keep UI feedback between 150 and 300 ms, and respect reduced-motion settings.
- **Accessibility:** WCAG AA contrast in every theme (4.5:1 body text, 3:1 large text and controls), visible focus rings, tap targets at least 44 px.
- **Reference:** {{site or screenshot, or "none"}}. Tokens only: no copied logos, images, illustrations or text.

## Colors
{{The role of each color and where it's used. Contrast of text on background, surface and primary.}}

## Typography
{{Fonts (free or licensed for web), where each style is used. Two families at most.}}

## Layout
{{Grid, maximum content width, spacing rhythm, breakpoints.}}

## Elevation & Depth
{{Shadows, blur or borders that create depth in this style, and the solid fallback if it uses blur.}}

## Shapes
{{Corner radius rules; the one icon set.}}

## Components
{{Buttons, inputs, cards, navigation, and the loading, empty and error states.}}

## Do's and Don'ts
- Do: {{style-specific do}}
- Don't: add a second animation library, use more than two font families, ship lorem ipsum, or invent testimonials, logos or stats.
