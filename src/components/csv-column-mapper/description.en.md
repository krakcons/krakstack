---
slug: csv-column-mapper
path: /docs/csv-column-mapper
title: CSV Column Mapper
description: Match CSV columns to import fields before previewing an import.
order: 5
locale: en
section: components
type: reference
createdAt: "2026-12-10"
updatedAt: "2026-12-10"
---

# CSV Column Mapper

Each row shows a numbered source column, its header, and a separately labeled sample when available. Choose a destination under **Import as**, or choose **— Ignore —** to skip the column. If the destination is already in use, the assignment moves to the selected row. When both rows have assignments, they swap.

Pass columns in CSV order. Supply the first row's cell as `header` and a later example as `sample`. When the first row is data, the mapper shows its cell as a sample. The controlled value stores `hasHeader` and a `columns` object keyed by destination field ID with zero-based source indices. Unmapped fields are omitted.

Use `required` to show a warning when a destination has no mapping. The host parses the CSV, initializes the mapping, validates required fields, and applies the mapping to the import. Use Base UI shadcn Select and Checkbox. Built-in labels follow `KrakstackProvider`; supply `locale` or `messages` to override them.
