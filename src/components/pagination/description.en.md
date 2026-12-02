---
slug: pagination
path: /docs/pagination
title: Pagination
description: Navigate pages, change page size, and show result totals.
order: 4
locale: en
section: components
type: reference
---

# Pagination

`Pagination` renders controlled page controls for lists and tables. The app supplies a zero-based `page`, `pageCount`, `pageSize`, and `totalRows`, and decides what results to load. Reset the page when a new page size or filter makes it invalid.

Use `compact` in a narrow panel, `selectedRows` to include a selection count, or `showResults={false}` if you already show the result summary. English and French labels follow `KrakstackProvider`; pass `locale` or locale-keyed `messages` to override them.
