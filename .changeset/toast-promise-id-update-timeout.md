---
"pine-design-system": minor
---

`Toast` updates:

- `toast.promise()` takes an `id`, so `update` and `close` can reach the loading toast while the promise is pending, for example to show progress or to cancel. An id that is already open turns that toast into the loading toast.
- `toast.update()` takes a `timeout`, which restarts the timer. A toast added with `timeout: 0` while work runs can close on its own once the work is done.
