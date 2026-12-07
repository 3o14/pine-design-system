---
"pine-design-system": minor
---

Add a `foreground` color token for intent-colored text, and give crayon light a pastel primary.

- Every intent has a new `foreground` token. It is the color for intent-colored text on the page, and it contrasts at least 4.5:1 with the page background, the elevated background, and the intent's `weak` background in every theme and mode.
- Outline, ghost, and weak `Button` and `Badge`, the selected `Tab`, the highlighted `Dropdown` option, `Text` with an `intent`, and `TextField` status messages now use `foreground` instead of `surface`. `surface` is a background color, so this text was hard to read in many themes, as low as 1.22:1. In crayon light, outline `secondary` text was almost invisible. Basic light `warning` was 1.53:1.
- Crayon light's default primary is now a pastel violet (`#a78bfa`) with dark text, to match the theme's other intents. Before, it used the shared `#7c3aed`. `ThemeProvider` now sets each design's default primary when `primaryColor` isn't set.
- A generated `primaryColor` palette includes `foreground` too, and `ThemeProvider` sets it as `--pie-primary-foreground`.
