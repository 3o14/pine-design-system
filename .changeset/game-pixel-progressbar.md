---
"pine-design-system": minor
---

`ProgressBar` has a pixel-game look in the game theme: ten cells inside the pixel frame, each worth 10% of the range. Progress fills whole cells and rounds down, so the bar only looks full at the maximum. The indeterminate bar moves a group of three lit cells one cell at a time. In game light the empty cells use `neutral.border`, because the previous track color disappeared on a white page, and the `neutral` intent fills cells with `surface.textMuted` so filled and empty cells stay distinct. Basic and crayon are unchanged.
