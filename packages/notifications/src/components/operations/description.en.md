---
slug: notifications-admin-operations
path: /docs/notifications-admin-operations
title: Operations
description: Review provider feedback, manage suppressions and browse the suppression audit.
order: 104
locale: en
section: notifications
type: reference
---

# Operations

`NotificationOperations` renders the views enabled by its `views` prop. The host controls the active view, filters and mutations. Use `NotificationFeedbackTable`, `NotificationSuppressions` or `NotificationSuppressionAudit` independently when the host supplies navigation.

See the [administration guide](/docs/notifications-administration) for permission and data-loading requirements.

## Dependencies

Uses the operations schemas from `@krak-stack/notifications` and the registry table and form from `@krak-stack/registry`.
