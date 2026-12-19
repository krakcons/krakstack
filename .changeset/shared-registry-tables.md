---
"@krak-stack/registry": patch
---

Reuse published renderer modules when registry components compose each other, so apps do not ship a separate copy for every import. Data Table also shares its model, schemas, and styles across renderers and services. Use `@krak-stack/registry/tailwind-html.css` or `@krak-stack/registry/tailwind-react.css` to scan only your renderer and shared registry styles. The existing `@krak-stack/registry/tailwind.css` continues to scan both renderers.
