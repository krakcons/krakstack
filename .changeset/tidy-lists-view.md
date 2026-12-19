---
"@krak-stack/registry": patch
---

Add standalone Filter Button and View Button components for React and Effect UI HTML. View Button offers text and icon-only triggers. Data Table uses both controls and groups sort order, grouping, layout, and visibility under View. Use `ListQuery` for paginated requests and `ListQueryStandard` for router validation; existing query imports remain compatible.

Filter, pagination, and view schemas are also available as renderer-independent package exports. `ListQuery` composes the filter and pagination schemas with the view's sort field.

Data Table uses individual Filter, View, and Export buttons that hide their labels on small screens. Filter and View show an active dot, and the standalone Export Button downloads JSON data as CSV or JSON.
