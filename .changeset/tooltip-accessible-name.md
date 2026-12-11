---
"pine-design-system": minor
---

`Tooltip`: screen readers now hear the tooltip's content. Before, the trigger had no reference to it, so an icon-only button such as `<Tooltip content="Bold"><Button><BoldIcon /></Button></Tooltip>` was announced as an unnamed button. Now the content names a trigger that has no text and no name, and is read after the name of any other trigger while the tooltip is open. The new `announceAs` prop (`"label"` or `"description"`) chooses one yourself. A name the trigger already has (`aria-label`, `aria-labelledby`, a `<label>`, `alt`, or `title`) is never replaced, and string content that repeats it is not read twice.
