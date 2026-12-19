---
"@krak-stack/registry": patch
---

Add standalone Filter, View, and Export components for React and Effect UI HTML. View groups sort order, grouping, layout, and visibility. Filter and View offer Reset actions. Use `ListQuery` for paginated requests and `ListQueryStandard` for router validation; existing query imports remain compatible.

Filter, pagination, and view schemas are also available as renderer-independent package exports. `ListQuery` composes the filter and pagination schemas with the view's sort field.

Data Table uses individual Filter, View, and Export buttons that hide their labels on small screens. Filter and View show an active dot, and standalone Export downloads JSON data as CSV or JSON.
