---
"pine-design-system": minor
---

`Tooltip`: screen readers now hear the tooltip's content. Before, the trigger had no reference to it, so an icon-only button such as `<Tooltip content="Bold"><Button><BoldIcon /></Button></Tooltip>` was announced as an unnamed button. Now the content names a trigger that has no text, and is read after the name of a trigger that has text while the tooltip is open. The new `announceAs` prop (`"label"` or `"description"`) chooses one yourself. A trigger's own `aria-label` or `aria-labelledby` is never replaced, and content that repeats the trigger's name is not read twice.
