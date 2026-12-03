---
slug: notifications-admin-deliveries
path: /docs/notifications-admin-deliveries
title: Deliveries
description: Review delivery metrics, activity, details and attempt history.
order: 103
locale: en
section: notifications
type: reference
---

# Deliveries

`NotificationDeliveries` combines an overview and an activity table. The host controls the source, active view, table state and selected delivery. For a custom screen, compose `NotificationDeliveryOverview`, `NotificationDeliveryActivity`, `NotificationDeliveryDetails` and `NotificationAttemptHistory` directly.

The [administration guide](/docs/notifications-administration) covers protected reads and email previews.

## Dependencies

Uses the delivery schemas from `@krak-stack/notifications` and the registry table and locale provider from `@krak-stack/registry`.
