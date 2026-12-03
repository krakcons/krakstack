---
slug: notifications-admin-contacts
path: /docs/notifications-admin-contacts
title: Contacts
description: List contacts, create new records and withdraw email consent from an admin screen.
order: 101
locale: en
section: notifications
type: reference
---

# Contacts

`NotificationContacts` renders a contact list and creation form. Pass a page, localized messages, a default contact locale and your create and withdrawal callbacks. Creating a contact does not subscribe them.

Use `NotificationContactDetails` to display a selected contact. The [administration guide](/docs/notifications-administration) shows how to connect the views to a protected API.

## Dependencies

Uses the notifications admin schemas from `@krak-stack/notifications` and the registry table and form from `@krak-stack/registry`.
