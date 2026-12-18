---
"@krak-stack/registry": patch
---

Remove rendererless component exports. Import React components from `@krak-stack/registry/<component>/react` and Effect UI HTML components from `@krak-stack/registry/<component>/html` where available. For example, replace `@krak-stack/registry/app-brand` with `@krak-stack/registry/app-brand/react`.

Use `support/react` for the former `support-dialog` alias, `webhooks/react` for `webhooks/client`, `audit-log-table/react` for `events/client`, and `tracking-notice/react` for `events/tracking-notice`.
