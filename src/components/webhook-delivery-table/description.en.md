---
slug: webhook-delivery-table
path: /docs/webhook-delivery-table
title: Webhook Delivery Table
description: Browse webhook delivery status, retries, and payloads.
order: 4
locale: en
section: components
type: reference
createdAt: "2026-11-01"
updatedAt: "2026-12-02"
---

# Webhook Delivery Table

`WebhookDeliveryTable` shows delivery activity, including retry details and the JSON payload for a selected delivery. A failed attempt stays visible as failed while waiting for its next retry. Pass only deliveries and payload fields the current user may see.

Pass the current page as `entries`, the total result count as `rowCount`, and use `onStateChange` to fetch a new page when the table state changes. Use `linksColumn` if your app provides links related to each delivery. English and French labels are built in.

For a source install, import from `@/components/webhook-delivery-table/react`. The older `@/services/webhooks/client/delivery-table` source import and `@krak-stack/registry/webhooks/client` package import still work.

In Effect UI HTML, handle `QueryChanged` for search, filters, and server pagination. Pass the controlled `query`, authorized row links by ID, and the current result page. Set `canExport` only if the host handles `ExportRequested` with an authorized, CSV-safe export.
