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

Pass `title`, `value`, `description`, and `icon` to `StatsCard`. Format numeric values in the app when you need units or locale-specific formatting. Pass children to add a chart or supporting content.

Wrap the card in a link with `className="group/card-link"` to enable the linked card’s hover styles.

In Effect UI HTML, pass `icon` and any supplementary content through `slots.icon` and `slots.content`.

For connected metric tabs, use `variant="embedded"` and apply `statsCardTabsClasses.list` and `.tab` to your tabs primitive’s list and triggers. The primitive handles selection and keyboard navigation. Use only non-interactive text and icons inside each trigger.
