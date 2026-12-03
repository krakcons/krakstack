---
"@krak-stack/registry": patch
---

Use the same Effect UI model for React and HTML DataTable state and saved preferences. Existing React query callbacks and saved browser preferences continue to work.

Both renderers also share the row-processing pipeline. Current-page exports now match the rows shown when client-side grouping turns pagination off.
