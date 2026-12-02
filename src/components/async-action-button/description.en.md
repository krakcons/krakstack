---
slug: async-action-button
path: /docs/async-action-button
title: Async Action Button
description: Run an explicit async action with duplicate-click protection and accessible feedback.
order: 4
locale: en
section: components
type: reference
createdAt: "2026-11-10"
updatedAt: "2026-12-02"
---

# Async Action Button

An action button with pending, success and failure states. Rendering never starts work. The shared model ignores repeat activation while the action is pending.

## React API

| Prop                    | Type                                   | Default                  |
| ----------------------- | -------------------------------------- | ------------------------ |
| `onAction`              | `() => Promise<void>`                  | Required                 |
| `onPendingChange`       | `(pending: boolean) => void`           | —                        |
| `children`              | `ReactNode`                            | Initial label            |
| `disabled`              | `boolean`                              | `false`                  |
| `locale`, `messages`    | Locale and partial locale-keyed labels | Provider; English/French |
| Button appearance props | `variant`, `size`, `className`, etc.   | Forwarded                |

Message keys: `pending`, `success`, `retry`, `error`. Exact-locale overrides take precedence over base-language overrides. Successful actions may be activated again. Retry is explicit, never automatic. Use a descriptive visible label rather than an icon-only button.

## Accessibility

Always a non-submit native button. Pending disables activation and sets `aria-busy`. A persistent status region announces progress and results. The spinner respects reduced motion. Errors render safe application-owned copy, never raw exception details.

## Integration

Return a `Promise<void>` from `onAction` and reject on failure. For Effect programs, use `Effect.runPromise` at the application boundary. For source installs, import from `@/components/ui/async-action-button`.

## Effect UI HTML API

Pass `label` as the initial button text. Optional props are `disabled`, `locale`, `messages`, `className`, and `containerClassName`. Bind the action with `RunAsyncAction.layerFromEffect` or wrap a Promise callback with `RunAsyncAction.layerFromAction`. Both are exported from the HTML entry point. For source installs, import `async-action-button/html` under the `components` alias in your `components.json`.

The host owns validation, persistence, and idempotency. Duplicate protection covers only the mounted instance. React's host Promise is not cancelled by unmounting, and pending notifications stay paired until it settles. In HTML, a scoped Effect action can be interrupted when its view unmounts; interruption does not undo work already sent to the server. Check the outcome before retrying a non-idempotent action.
