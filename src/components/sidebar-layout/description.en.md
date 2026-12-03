---
slug: sidebar-layout
path: /docs/sidebar-layout
title: Sidebar Layout
description: Compose a TanStack Router application shell with grouped navigation.
order: 4
locale: en
section: components
type: reference
---

# Sidebar Layout

Use `SidebarLayout` as the shell of a TanStack Router route. Supply navigation `groups`, then compose app-owned controls through `sidebarHeader`, `sidebarFooter`, and `headerActions`. The content is rendered from `children` or, if omitted, the router outlet.

Section links match nested routes by default. Set `exact: true` for the overview link so it is not highlighted on every child route. Search parameters do not affect highlighting; external links are never active.

The preview shows `SidebarPageHeader`, which renders a title, optional description, badge, and actions. The full sidebar is an application shell; mount it in a top-level route rather than inside another shell.

In Effect UI HTML, pass the router’s current pathname as `currentPath` and render the active page in the `content` slot. Supply the header, footer, and actions as slots.
