---
title: Administration
description: Set up protected notification administration for contacts, consent, campaigns, delivery inspection and provider feedback.
order: 22
section: notifications
type: how-to
---
# Administration

Manage contacts, consent, campaigns and email operations on the same delivery
ledger as your product notifications. Start with the [Notifications](/docs/notifications)
guide to configure the backend, PostgreSQL and workers.

| Package                             | Responsibility                                                                                       |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `@krak-stack/notifications/admin/*` | Effect services, schemas, protected API contracts and handlers, workflows and dispatch policy        |
| `/admin/<feature>/react`, `/admin/atoms` | Optional controlled React screens and Effect Atom helpers from `@krak-stack/notifications`       |
| Host application                    | Authentication, authorization, installation isolation, routes, translations and provider credentials |

The backend entry points remain Effect-only. You can use the administrative APIs
without React or build your own screens. The package does not create a public
admin route or grant access by itself.

## Installation

For the React views, install Notifications and the registry primitives:

```bash
bun add @krak-stack/notifications @krak-stack/registry
```

Install its React, Effect Atom, Effect browser platform, TanStack, Base UI and icon peer dependencies listed
in the [UI setup guide](https://github.com/krakcons/krakstack/blob/main/packages/notifications/ADMIN-UI.md).
The UI reuses registry's generic tables and forms, not a second notification engine.

Add its Tailwind source alongside your host theme and base styles:

```css
@import "@krak-stack/notifications/tailwind.css";
```

```tsx
import { NotificationContacts } from "@krak-stack/notifications/admin/contacts/react";
import { NotificationCampaigns } from "@krak-stack/notifications/admin/campaigns/react";
import { NotificationOperations } from "@krak-stack/notifications/admin/operations/react";
import { NotificationDeliveries } from "@krak-stack/notifications/admin/deliveries/react";
import {
  makeNotificationContactAtoms,
  makeNotificationCampaignAtoms,
  makeNotificationOperationsAtoms,
  makeNotificationDeliveryAtoms,
} from "@krak-stack/notifications/admin/atoms";
import { KrakstackProvider } from "@krak-stack/registry/krakstack-provider";
```

See the live examples for [Contacts](/docs/notifications-admin-contacts),
[Campaigns](/docs/notifications-admin-campaigns),
[Operations](/docs/notifications-admin-operations) and
[Deliveries](/docs/notifications-admin-deliveries). Supply controlled data, table state, callbacks and English/French
messages through the host's Paraglide integration. Share the registry
`KrakstackProvider` for locale and component defaults. Language switchers should
display `English` and `Français` in either locale.

## Host table and record presentation

Use [`NotificationPresentationProvider`](/docs/notifications-admin-presentation)
from `@krak-stack/notifications/admin/presentation/react`. Wrap delivery and operations views
to reuse your application's table styles and resolve internal references into
record names. The default registry table and reference rendering remain unchanged
when no provider is present.

```tsx
<NotificationPresentationProvider
  Table={ApplicationNotificationTable}
  renderReference={(kind, id) => <RecordReference kind={kind} id={id} />}
>
  <NotificationDeliveries {...deliveryProps} />
</NotificationPresentationProvider>
```

`Table` accepts the registry DataTable interface, including controlled state,
pagination, filters and actions. A host adapter may customize columns, export
labels and safe export scope. `renderReference` receives a reference kind and ID;
the host owns name lookup, loading/unavailable states and authorized record links.
Neither hook changes data or grants permissions. Keep IDs intact in requests and
mutation callbacks even when the UI displays names.

## Protected backend setup

Mount only the backend groups your host needs, with mandatory host authorization:

| Backend subpaths                                         | Purpose                                                                  |
| -------------------------------------------------------- | ------------------------------------------------------------------------ |
| `/admin/api`, `/admin/api.builder`                       | Contacts and consent with host `SendAdmin` middleware                    |
| `/admin/campaign.api`, `/admin/campaign.api.builder`     | Campaign creation, scheduling and reports                                |
| `/admin/operations.api`, `/admin/operations.api.builder` | Email operations, feedback and audited suppressions                      |
| `/admin/delivery.api`, `/admin/delivery.api.builder`     | Read-only staff delivery access with separate `DeliveryAdmin` middleware |

These subpaths belong to `@krak-stack/notifications`, not the React package.
The existing `/api/send` HTTP prefix is retained. Protect the frontend route as
well as each API; hiding a tab is not authorization. Derive actors and scope from
trusted server authentication, never browser-supplied identifiers.

Acquire the contact layer to run administration migrations before use. Compose
workers with `sendRuntimeLayer` from `@krak-stack/notifications/admin/policy` when
using its protected deliveries: a missing named dispatch policy fails closed.
Campaigns also require persistent durable-workflow workers and sender/environment
safeguards. See the [backend integration guide](https://github.com/krakcons/krakstack/blob/main/packages/notifications/ADMIN.md)
for layer composition, grants and signed unsubscribe routes.

## Contacts and consent

`NotificationContacts` manages recipients without requiring login accounts,
KrakAuth, organizations or a project directory. Creating or linking a contact
never subscribes it. Consent grants and withdrawals are explicit audited facts;
suppression is a separate sending restriction.

Contact details expose consent history and links to delivery activity. Signed
contact unsubscribe links and public confirmation/one-click routes are available.
Keep signed unsubscribe capabilities out of administrative list responses.

For new publications, use `NotificationService.publish()` with an explicit policy
and immutable recipient snapshot. Marketing consent is bound to the subject,
address, exact scope and purpose. Existing `queueEmail()` calls remain deprecated
compatibility entry points; do not rewrite queued work to migrate callers.

## Campaigns

`NotificationCampaigns` supports English/French content, scheduling, pause/resume,
cancellation, subscribed-audience snapshots and delivery reports. Completion means
publication finished, not confirmed delivery or reading.

Production requires host credentials, sender/environment checks, persistent
workflow workers, authenticated provider feedback, rate limits and retention
policies. Topics, imports, reusable templates, open/click analytics and SMS are
not implemented.

## Operations and delivery inspection

`NotificationOperations` provides installation-scope email statistics, searchable
delivery and attempt inspection, individual provider feedback, suppression lists
and audited blocking/unblocking. The host console links contacts, campaigns,
skipped recipients and provider evidence. Operations and campaigns refresh every
15 seconds and support manual refresh.

Removing a suppression requires the exact reviewed row version and an audit
reason. Stale changes are rejected. Unblocking never restores consent, clears an
account opt-out, revives a delivery or resends mail. Administrative operations omit
rendered message bodies, signed unsubscribe tokens and credentials.

For existing product emails, opt in to `NotificationDeliveryAdmin` from
`@krak-stack/notifications/admin/deliveries` and mount its protected routes.
`NotificationDeliveries` displays overview metrics, activity and attempt history
without republishing, manufacturing contact records or changing retries.

`SendAdmin` alone never grants staff access to product emails. The host must
provide `DeliveryAdmin` with explicit exact, organization or installation grants.
Null scope fields are exact nulls, not wildcards. `deliveryScopes` supports
source-independent grants; reference namespaces use an explicit allowlist.
Authorization applies before counts, search, filtering and pagination.

Provider acceptance, delivery confirmation, feedback coverage and consent remain
distinct facts. Authenticated feedback can suppress email after permanent bounces
or complaints; SES normalization and pending-event reconciliation are included.
Native publications require explicitly configured feedback coverage. A contact
association alone implies neither coverage nor confirmed delivery.

## Tables, atoms and authorization changes

Lists use shared KrakStack search, typed column filters, sorting, column visibility
and server pagination. PostgreSQL computes totals and pages over the full
authorized dataset. Pass controlled table state and authoritative totals; retain
the previous total during loading to avoid resetting pagination to page zero.

The `/atoms` factories are optional. Use host-owned atoms or customize the
HttpClient transport for authentication and CSRF needs. Keep query invalidation
beside mutations. Recreate staff atoms when their non-secret `authorizationKey`
changes, unmount on sign-out and clear retained data on authorization failures.
A cache key partitions data; it is not permission evidence. Prevent shared HTTP
caching of administrative responses.

The [bilingual host console example](https://github.com/krakcons/krakstack/blob/main/src/agent-examples/send/console.tsx)
shows `NotificationsAdminPanel` and `makeNotificationsAdminAtoms`, protected
composition, query retention, inspection dialogs and authorization-revocation
clearing. It is an integration example, not a public route or mandatory router.

## Package boundary

Import notification administration screens and Atom helpers exclusively from
`@krak-stack/notifications`. They are not registry exports or shadcn items.
Registry supplies only shared primitives and does not depend on either notification
SDK. Its published 0.2.2 release is supported; no new registry release is required.
Already published packages and legacy notification engines remain unchanged.

## Related references

- [Notifications](/docs/notifications)
- [Backend administration guide](https://github.com/krakcons/krakstack/blob/main/packages/notifications/ADMIN.md)
- [UI setup guide](https://github.com/krakcons/krakstack/blob/main/packages/notifications/ADMIN-UI.md)
- [Canonical publication and consent](https://github.com/krakcons/krakstack/blob/main/packages/notifications/PUBLICATION.md)
