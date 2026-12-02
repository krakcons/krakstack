---
slug: loading
path: /docs/loading
title: Loading
description: Show a compact spinner with a visible, localized label while content loads.
order: 4
locale: en
section: components
type: reference
updatedAt: "2026-12-02"
---

# Loading

Use `Loading` for a pending route, card, table or inline region. The default `inline` variant takes no minimum height. Use `variant="centered"` for route-level pending content.

Set the app locale with `KrakstackProvider` or pass `locale` to override it. Supply `label` for a task-specific message, or override the `loading` message by locale. Exact locale overrides take precedence over base-language overrides; the built-in defaults are English and French.

`className` targets the wrapper. The indicator displays text but does not set `aria-busy` on the region being loaded; the host owns that state.

For source installs, import from `@/components/loading/react` or `@/components/loading/html`. The legacy React path `@/components/ui/loading` remains available.
