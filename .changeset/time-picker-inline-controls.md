---
"@krak-stack/registry": patch
---

Rename `TimePicker` to `TimeInput` and replace the `time-picker` registry and package paths with `time-input`. Use a native time field for direct editing in both renderers. The browser controls the field’s display format; `hourCycle` still controls the clock menu, whose AM and PM lists now start at 12. The clock and clear buttons sit inside the field, and the Effect UI menu has scrollable time columns.
