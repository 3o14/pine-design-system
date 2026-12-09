---
"pine-design-system": minor
---

`Dialog` fixes:

- `closeOnEscape={false}` now keeps the dialog open when Escape is pressed. It used to turn off modal behavior instead, so Escape still closed the dialog, focus could leave it, and the page behind scrolled. The dialog is now always modal.
- Other HTML attributes, such as `id`, `aria-*`, and `data-*`, now reach the dialog element instead of being dropped.
- `Dialog` forwards its ref to the dialog element.
