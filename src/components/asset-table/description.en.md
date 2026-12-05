---
slug: asset-table
path: /docs/asset-table
title: Asset Table
description: Browse and manage file metadata.
order: 24
locale: en
section: components
type: reference
createdAt: "2026-12-05"
updatedAt: "2026-12-05"
---

# Asset Table

`AssetTable` displays names, MIME types, sizes, and timestamps. Pass records with `id`, `name`, `mimeType`, `byteSize`, `createdAt`, and `updatedAt`. Timestamps are `Date` values. Search, sorting, and pagination operate on the supplied rows.

Pass `status` to show loading, errors, or a custom empty message. Preview, download, replace, delete, and bulk delete appear only when you provide the corresponding callbacks.

The app owns permissions, confirmation dialogs, signed URLs, and mutations. Pass only metadata the current user is allowed to see, including in CSV exports.
