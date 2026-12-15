---
slug: access-table
path: /docs/access-table
title: Access Table
description: Display permissions for project roles and API-key types.
order: 25
locale: en
section: libraries
type: reference
updatedAt: "2026-12-07"
---

# Access Table

`AccessTable` is a read-only reference from the [Access library](/docs/access). Pass a project or resource access definition directly, or provide its `actions` and `roles`. Each row represents a permission, and each role column shows whether it grants that permission.

For example, `<AccessTable access={ResourceAccess.catalog("group")} />` shows what each group role grants. It does not look up assignments or show who holds a role on a particular group. If the definition lives in a server-only module, pass its catalog to the client as data.

If the definition includes `apiKeys`, a separate table shows permissions assignable to user and organization keys. It does not show any individual key’s effective grants or enforce authorization.

For definitions created with `defineProjectAccess`, the table shows the project’s declared roles. It does not show cross-project grants added by `.merge()`; use `permissionsForRoles` to inspect those effective grants.

Set `locale` to `en` or `fr` for the table’s built-in copy. Use `labels.roles` and `labels.permissions` to translate names without changing IDs.

For resource roles, `defineResourceAccessLabels(catalog, labels)` checks that the labels match the catalog’s roles and actions.
