---
slug: notifications-admin-campaigns
path: /docs/notifications-admin-campaigns
title: Campaigns
description: Draft bilingual email campaigns and manage scheduling and campaign status.
order: 102
locale: en
section: notifications
type: reference
---

# Campaigns

`NotificationCampaigns` lists campaigns and edits English and French drafts. The host owns the current selection, report and scheduling or status-change callbacks. The preview only changes local data; it does not send email.

See the [administration guide](/docs/notifications-administration) to wire the callbacks to protected endpoints.

## Dependencies

Uses the campaign schemas from `@krak-stack/notifications` and the registry table and form from `@krak-stack/registry`.
