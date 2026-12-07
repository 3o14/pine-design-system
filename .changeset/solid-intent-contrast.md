---
"pine-design-system": patch
---

Raise solid intent text contrast to WCAG AA (4.5:1) in every theme, mode, and state. This fixes solid `Button`, `Badge`, and `Alert` text that fell as low as 2.77:1.

- Light mode `primary`, `success`, and `danger` (white text) are one step darker. The default primary is now `#7c3aed` (was `#8b5cf6`), success `#15803d`, and danger `#dc2626`.
- Crayon light `danger` keeps its pastel red and uses dark text.
- In dark mode, hover and active states under dark text now get lighter instead of darker, so they no longer lose contrast (e.g. basic dark `secondary` active was 2.36:1).
- `primaryColor` on `ThemeProvider` picks white or dark text by real WCAG contrast. When neither reaches 4.5:1, the generated surface is darkened or lightened just enough to pass, and hover and active move away from the text color.
- `docs/public/tokens/design-tokens.json` now lists the dark mode `weak` values the themes actually ship (`35%, black`).
