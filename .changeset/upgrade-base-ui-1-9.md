---
"pine-design-system": minor
---

Upgrade `@base-ui/react` to 1.9.0, which brings its fixes to focus handling, timers, and form controls.

- `Checkbox`: Enter no longer toggles the checkbox. Like a native checkbox, it submits the form through its default submit button; Space still toggles.
- `Dialog`: focus moves into the dialog just after it opens, rather than in the same commit. Tests that press Tab right after opening a dialog should wait for focus first.
