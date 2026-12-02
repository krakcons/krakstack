---
slug: icon-input
path: /docs/icon-input
title: Icon Input
description: Search an Iconify collection and select an icon by name.
order: 4
locale: en
section: components
type: reference
updatedAt: "2026-12-02"
---

# Icon Input

`IconInput` is a controlled picker for an [Iconify](https://icon-sets.iconify.design/) collection. It defaults to `lucide`; use `collection` to select another collection. Both `value` and `onValueChange` use the icon name without its collection prefix, such as `circle-help`.

## Search

Typing sends the search query and collection to Iconify. The picker virtualizes results and supports keyboard navigation. An empty query shows a prompt and a link to browse the collection.

## Localization

English and French labels follow `KrakstackProvider` unless you pass `locale`. To customize the labels, pass locale-keyed `messages`. Exact locale keys such as `fr-CA` take precedence over base keys such as `fr`, with English as the fallback for unsupported languages.
