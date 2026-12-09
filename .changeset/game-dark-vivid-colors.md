---
"pine-design-system": patch
---

Give game dark mode saturated arcade colors for the solid intents, in place of the near-white pastels.

- `primary`, `secondary`, `success`, `warning`, and `danger` in game dark now use saturated colors (`#9466ff`, `#1fb8ff`, `#22e06b`, `#ffb020`, `#ff4d5e`) with dark text. Before, `toNeon()` lifted the 400 steps to near-white pastels (`#d6eeff`, `#ffefd6`) that clashed with the white pixel frames.
- Solid text keeps at least 5:1 in every state. Hover and active mix in white, so they only raise the contrast.
- The game dark default primary is now `#9466ff`, set by `ThemeProvider` when `primaryColor` isn't set. A custom `primaryColor` is unaffected.
