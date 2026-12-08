---
"@krak-stack/registry": patch
---

Replace the legacy docs catalog, integration generators, and documentation toolkit with a Markdown-backed `Docs` service, read-only HttpApi, and React and Effect UI HTML renderers. Hosts publish Markdown with frontmatter and pass a slug and locale to `Docs`. React accepts optional `initialData` for SSR and `options` for presentation without a provider. Both renderers share an Effect UI search query.
