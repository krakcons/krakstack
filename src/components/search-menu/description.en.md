---
slug: search-menu
path: /docs/search-menu
title: Search Menu
description: Search grouped pages and actions in a keyboard-accessible command palette.
order: 4
locale: en
section: components
type: reference
---

# Search Menu

`SearchMenu` displays groups of searchable items in a command palette. Each item can include an icon, description, keywords, shortcut label, or disabled state. Use an item’s `onSelect` for its action, or the menu’s `onSelect` to handle the selected item centrally.

Use `open` and `onOpenChange` to control the dialog. When the app supplies results, pass `shouldFilter={false}` with `query` and `onQueryChange` to use the app’s results without another filter pass. If another menu owns the global Command/Control+K shortcut, pass `enableShortcut={false}`.

Labels follow `KrakstackProvider` unless you pass a `locale`. Built-in English and French labels can be overridden through locale-keyed `messages`.

In Effect UI HTML, handle `Selected` (which carries the item ID), `OpenChanged`, and `QueryChanged`. For controlled `open` and `query`, apply the requested changes in your host model.
