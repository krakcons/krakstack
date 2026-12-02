---
"@krak-stack/registry": patch
---

Standardize npm renderer imports on `/react` and `/html` for Support and DangerConfirmation. Replace imports from `@krak-stack/registry/support` or `@krak-stack/registry/support-dialog` with `@krak-stack/registry/support/react`, and imports from `@krak-stack/registry/danger-confirmation` with `@krak-stack/registry/danger-confirmation/react`. Install the HTML source with `@krak-stack/support-dialog-html` or `@krak-stack/danger-confirmation-html`. Existing React source install commands are unchanged.
