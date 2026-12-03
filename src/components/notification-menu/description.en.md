---
slug: notification-menu
path: /docs/notification-menu
title: Notification Menu
description: Show unread notifications, inbox items, and archived items in a popover.
order: 4
locale: en
section: notifications
type: reference
createdAt: "2026-08-17"
updatedAt: "2026-12-02"
---

# Notification Menu

`NotificationMenu` displays notifications from `@krak-stack/notifications` or an application-owned store. Pass only records the current user is authorized to see. Your application owns fetching, mutations, and navigation; the menu reports notification IDs to `onMarkRead` and `onArchive`.

Opening the menu marks unread inbox items as read by default; use `markReadOnOpen={false}` to opt out. Set `renderItem` or `renderTrigger` to customize how items or the trigger appear. The menu follows `KrakstackProvider` unless you pass `locale`. English and French are built in, and `messages` accepts overrides keyed by locale.

If you use the Notifications package, import the React menu from `@krak-stack/notifications/client`. It re-exports the same component as `@krak-stack/registry/notification-menu/react`. For a source install, import from `@/components/notification-menu/react`.

In Effect UI HTML, pass plain-text items and host-owned navigation URLs. Handle `MarkRead` and `Archive` events in the host, then refresh the records. Set `canArchive` to expose archive buttons and pass `archivingIds` while a mutation is pending.
