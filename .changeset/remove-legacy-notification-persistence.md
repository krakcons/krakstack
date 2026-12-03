---
"@krak-stack/registry": patch
---

Remove the legacy Drizzle notification persistence adapter, its package exports and source-install item, and the optional `drizzle-orm` peer. Use the `@krak-stack/notifications` migration guide to adopt existing tables. This change does not drop or modify database tables.
