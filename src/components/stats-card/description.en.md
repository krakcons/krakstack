---
slug: stats-card
path: /docs/stats-card
title: Stats Card
description: Display a key metric with context and optional supporting content.
order: 4
locale: en
section: components
type: reference
---

# Stats Card

Pass `title`, `value`, and `icon` to `StatsCard`. Add a `description` or pass children for a chart or supporting content. Format numeric values in the app when you need units or locale-specific formatting.

Wrap the card in a link with `className="group/card-link"` to enable the linked card’s hover styles.

In Effect UI HTML, pass `icon` and any supplementary content through `slots.icon` and `slots.content`.

Use `StatsCardGroup` to connect cards in responsive rows. Cards start at 10rem and share the available space on their row. Browsers that support balanced flex wrapping distribute cards more evenly across rows. Pass cards as React children or through `slots.content` in Effect UI HTML. Cards inside the group use its shared border without a `variant` prop. Set `attached` to add just a top divider inside an existing panel, or use `size="sm"` on cards for smaller values.

For tabs, put your tabs primitive’s list directly inside `StatsCardGroup`. Tabs wrap across rows just like regular cards. Pass `active={id === selected}` to each card for the visual highlight. The tabs primitive still handles selection, accessibility, and keyboard navigation. Use only non-interactive text and icons inside each trigger.
