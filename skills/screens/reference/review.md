# Reviewing a screens run

Go through each sheet in `<run>/composites/` and note problems with the screen, devices and modes they affect. Open the full-length shot before reporting anything you're unsure of. Checklist IDs are in `../../audit/checklists/frontend.md`.

How to read the sheets:
- **Tiles:** each tile shows the first screen of the page. Web tiles share one scale per sheet (phones at 80%, tablets and the open foldable at 60%), so text sizes compare fairly.
- **Full-length shots:** these stop after 3 screen-heights, or the screen's `maxScreens`. They're cut at the screen's width, so content pushed off the right edge doesn't show; the "scrolls sideways" flag reports it instead.

## What to look for

| Look for | Usually means | Item |
|---|---|---|
| Content cut at the right edge, or the "scrolls sideways" flag | A fixed width, wide table or image, or long unbroken text | FE-06, FE-13 |
| A row of links, tabs or chips with items cut off, or the "hides" flag | A container that hides overflow instead of wrapping or scrolling | FE-06, FE-13 |
| Text cut off, overlapping, or spilling out of its box in the largest-text mode | Fixed heights or widths, single-line rows, ellipsis on important text | FE-11 |
| Largest-text shots that look the same as light, or "texts ignore size setting" | Text sized in px ignores the user's setting | FE-11 |
| Text hard to read, icons or logos invisible in dark mode, white boxes around images | Hard-coded colors, or a missing dark variant | FE-03, FE-10 |
| Some screens dark in dark mode while others stay light ("stays light in dark mode") | Dark mode only partly done | FE-10 |
| English left in a Spanish app ("Submit", "Loading...", default errors), or US formats like 11/30/2026 and $ | Strings outside the translation system, or dates and money formatted without the locale | FE-12 |
| Phone layout stretched across tablets and the open foldable (full-width buttons, very long lines, wasted space) | No tablet breakpoint | FE-13 |
| Folded foldable (360 px wide) worse than other phones | Layout assumes at least 375 px | FE-13 |
| Header, bottom bar or cookie banner covering content or buttons | Fixed elements without room reserved for them | FE-06 |
| Content under the notch, status bar or home indicator (native) | Missing safe-area handling | FE-06 |
| A screen with no way back or onward (no navigation, no back link), or a link to a missing page | Dead end | FE-07 |
| Blank screens, endless spinners, raw error text | Missing loading, empty or error states | FE-04 |
| Colors, fonts, corner radius or spacing that differ from DESIGN.md | Off-system styles | FE-01 |

Tap targets (about 44 px) can't be measured reliably from screenshots: note buttons and links that look tiny or crowded, and leave the measurement to /audit (FE-06).

## Severity
- **Critical:** a key task can't be done, or text can't be read, on devices most of the product's users have (in Honduras, small and mid-range Android phones).
- **High:** the same on fewer devices or modes, or a serious problem with a workaround (a nav link cut off that's also reachable elsewhere).
- **Medium:** it works but looks broken, like stretched tablet layouts, clipped secondary text or awkward wrapping.
- **Low:** polish.

## Known false alarms
- **Cut-off text:**
  - A purposely truncated list is fine if the full text is one tap away, on a detail page or in a tooltip.
  - Report truncation that hides information users need to choose, like product names or prices, even when it happens at every width.
- **Carousels and sliders:** they hide off-screen slides on purpose, so a "hides" flag on them is expected.
- **Low contrast:**
  - Text over photos and gradients is skipped.
  - The flag can trigger on disabled controls or decorative text; disabled controls are exempt from contrast rules.
- **Console errors:** errors from analytics or third-party scripts that fail offline are noise.
- **Fonts:** WebKit on Windows draws some fonts differently from a real iPhone. For example, buttons that don't set `font-family` show up in a serif font. Judge layout there, and fonts on a Mac.
- **Safari quirks:** web emulation copies screen size, pixel density, touch and the browser engine, but not iOS Safari's own quirks (toolbar resizing, zoom when an input under 16 px gets focus, date pickers). Check those in the iOS Simulator's Safari.
