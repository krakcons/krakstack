---
slug: permissions-input
path: /docs/permissions-input
title: Permissions Input
description: Select permissions from groups supplied by your app.
order: 461
locale: en
section: registry
type: reference
createdAt: "2026-12-05"
updatedAt: "2026-12-05"
---

# Permissions Input

Pass `groups` with stable group IDs and globally unique option IDs. Pass localized labels and the current `selected` record. The picker emits `{ ids, checked }` through React's `onChange` or HTML's `Changed` event. Apply that change to your record and pass it back in.

Select and clear all only affect the options you supplied. Set `disabled` to prevent selection changes while saving. The picker does not decide who can assign permissions or enforce access; validate submitted grants on the server. Use [Access Table](/docs/access-table) for a read-only view.
