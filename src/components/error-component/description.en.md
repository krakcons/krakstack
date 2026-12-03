---
slug: error-component
path: /docs/error-component
title: Error Component
description: Display a TanStack Router error with retry, home navigation and copyable diagnostics.
order: 4
locale: en
section: components
type: reference
createdAt: "2026-09-21"
updatedAt: "2026-12-02"
---

# Error Component

Use `ErrorComponent` as the router’s `defaultErrorComponent` or a route’s `errorComponent`. Retry reloads the entire document; `retryable={false}` hides it. The home link resolves through TanStack Router. Empty error messages use the localized fallback.

The active locale comes from `KrakstackProvider` unless `locale` overrides it. The `messages` map accepts exact- and base-locale overrides on top of the built-in English and French copy.

## Diagnostics and feedback

In Effect UI HTML, pass the host’s `pathname`, `homeHref`, and display-safe error summary. Handle the `Retry` event in the host; pass an existing trace reference in `diagnostics`. Use `makeErrorComponent` to compose an optional feedback view with the report.

The report includes the error name, displayed message, pathname, capture time and locale. If the clipboard is unavailable, users can select the report text. The component does not append stack traces, raw causes, request headers, query strings or fragments. Supply user-safe error messages.

Optional `diagnostics` fields add `app`, `version` and `reference`. Without an explicit reference, an Effect HTTP error can supply an existing W3C `traceparent` or B3 trace identifier, including through a standard `cause` chain. Missing or invalid identifiers are omitted. Preserve the original HTTP error as the `cause` when mapping transport failures to domain errors.

Use `renderFeedback(errorDetails)` to offer a host-owned support action with the same report. The error component does not send it automatically.

For source installs, import from `@/components/error-component/react`. The legacy `@/components/ui/error-component` path remains available.
