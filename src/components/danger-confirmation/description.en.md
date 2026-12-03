---
slug: danger-confirmation
path: /docs/danger-confirmation
title: Danger Confirmation
description: Confirm destructive actions with an optional exact phrase and safe async feedback.
order: 4
locale: en
section: components
type: reference
createdAt: "2026-11-10"
updatedAt: "2026-12-02"
---

# Danger Confirmation

A controlled alert dialog built on the existing primitive and Async Action Button. It closes only after successful confirmation and keeps failures visible.

## API reference

Both platforms accept `confirmation`, `locale`, `messages`, and `className`. Omit `confirmation` to confirm without typing.

React uses the controlled props below. Effect UI HTML accepts text for `title`, `description`, and `triggerLabel`, manages opening and closing itself, and runs the host action through `RunConfirmation`. The HTML usage example assumes the default `@/components/ui` alias; use your configured `components` alias for a source install, or the import shown in the Package tab.

| Prop                   | Type                                   | Default                  |
| ---------------------- | -------------------------------------- | ------------------------ |
| `open`, `onOpenChange` | `boolean`, `(open: boolean) => void`   | Required                 |
| `title`, `description` | `ReactNode`                            | Required                 |
| `confirmation`         | Exact case-sensitive `string`          | No phrase                |
| `onConfirm`            | `() => Promise<void>`                  | Required                 |
| `locale`, `messages`   | Locale and partial locale-keyed labels | Provider; English/French |

Message keys: `confirm`, `cancel`, `typeToConfirm`, `pending`, `error`. Confirmation text is not trimmed or normalized. Reopening clears it. Pending blocks typing, cancellation and Escape dismissal; the host must not forcibly close or replace the dialog while work is running.

## Accessibility

The dialog supplies a title, description, focus containment and an associated input label. Keep title and description noninteractive. In React, the external trigger belongs to the host: restore focus to it from `onOpenChange`, or move focus to the next logical place if the trigger was deleted. The HTML dialog returns focus to its own trigger.

## Integration

Authorize and validate on the server. Confirmation is only a UI safeguard. Keep the dialog scoped to one entity; close before changing the target. The host owns cancellation, timeouts, idempotency and partial-failure recovery. A rejection does not prove that no side effects occurred. Override action labels for destructive operations other than deletion.
