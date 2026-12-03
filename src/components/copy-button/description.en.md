---
slug: copy-button
path: /docs/copy-button
title: Copy Button
description: Copy text to the clipboard and announce success or failure without changing the button’s accessible name.
order: 4
locale: en
section: components
type: reference
updatedAt: "2026-12-02"
---

# Copy Button

On Effect UI HTML, pass the text as `value: Redacted.make(text)`. The button uses the browser clipboard and announces the result without changing its accessible name. Use `valueDescription` for a short label, not the copied text itself.

Use `CopyButton` to copy a string on activation. The default and `sm` layouts show only an icon; `large` adds the visible copy label.

## API reference

| Prop                 | Type                                   | Default                  |
| -------------------- | -------------------------------------- | ------------------------ |
| `value`              | `string`                               | Required                 |
| `valueDescription`   | `string`                               | —                        |
| `copyVariant`        | `"default" \| "sm" \| "large"`         | `"default"`              |
| `locale`, `messages` | Locale and partial locale-keyed labels | Provider; English/French |
| `onCopied`           | `() => void`                           | —                        |
| `onCopyError`        | `(error: Error) => void`               | —                        |
| `resetDelay`         | `number` (milliseconds)                | `1500`                   |
| Button props         | `variant`, `size`, `disabled`, etc.    | Forwarded                |

Message keys: `copy`, `copied`, `copyFailed`. An explicit `locale` overrides `KrakstackProvider`. Exact-locale message overrides take precedence over base-language overrides.

## Accessibility and clipboard access

Use a short `valueDescription`, such as "development command", to distinguish the button from other copy controls. Don’t put sensitive values in the description: it appears in the accessible name and status announcements. You can override the accessible name with `aria-label`.

The browser’s Clipboard API requires a secure context and may reject a write. If copying fails, the button announces the failure and remains available for an explicit retry.

For source installs, import from `@/components/copy-button/react`. The legacy `@/components/ui/copy-button` path remains available.
