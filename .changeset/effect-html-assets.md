---
"@krak-stack/registry": patch
---

Add Effect UI HTML versions of Asset Input and Asset Table. Share upload staging, progress, cancellation and publication retry between React and Effect UI, while keeping transport and asset selection application-owned.

Keep publication retries isolated to their upload job, preserve cancellation when the HTML field is disabled, and match the React asset picker’s trigger and option alignment.
