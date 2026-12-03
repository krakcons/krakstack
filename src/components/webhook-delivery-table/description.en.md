---
slug: webhook-delivery-table
path: /docs/webhook-delivery-table
title: Webhook Delivery Table
description: Inspect webhook delivery statuses, retry details and JSON payloads.
order: 751
locale: en
section: components
type: reference
---

# Webhook Delivery Table

Pass a page of deliveries and the total matching row count. Both renderers use DataTable. React emits query changes through `onStateChange`; Effect UI HTML emits `QueryChanged` with `page`, `pageSize`, `globalFilter`, `filters`, and `sort`. Use the query to fetch the next authorized result and pass it back to the table.

Only pass payload fields the viewer may inspect. React exports the displayed page; for HTML, enable `canExport` only when the host implements `ExportRequested` with an authorized export. See [Webhooks](/docs/webhooks) for delivery and retry setup.
