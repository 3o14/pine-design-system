---
"pine-design-system": minor
---

Add `ToastProvider` and `useToast` for brief notifications, such as "Changes saved", that stack in a corner of the window and close on their own.

- `toast.add()` shows a toast and returns its id; `update` and `close` change or close it, and `close()` with no id closes them all. Adding an id that is already open updates that toast, so a repeated message shows once.
- `toast.promise()` shows a loading toast with a spinner that turns into a success or error toast when the promise settles.
- `intent` sets the icon and how urgently screen readers announce the toast (`danger` and `warning` with high priority). `variant` is `surface` (colored icon) or `solid` (filled).
- `action` adds a button such as "Undo". Toasts pause while hovered or focused, can be swiped away, and F6 moves focus to them.
- `ToastProvider` takes `position` (six corners and edges), `limit`, `timeout`, `closeLabel`, and `className` (for moving the stack clear of a fixed header). `createToastManager()` shows toasts from code outside React.
- Each design gets its own look: a pixel frame with a back plate in game, and a hand-drawn outline in crayon.
