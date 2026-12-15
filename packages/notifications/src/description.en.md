---
slug: notifications
locale: en
title: "Notifications"
description: "Configure durable notification delivery, APNs/FCM push, and direct authentication email with the KrakStack notifications package."
section: "notifications"
order: 17
---

# Notifications

## Installation

```sh
bun add @krak-stack/notifications@0.3.0 @effect/sql-pg@4.1.0 effect@4.1.0
```

## Usage

```ts
import { PgClient } from "@effect/sql-pg";
import { Config, Effect, Layer } from "effect";
import { NotificationService } from "@krak-stack/notifications";
import {
  NotificationRuntime,
  ReminderHandlerRegistry,
  notificationWorkersLayer,
} from "@krak-stack/notifications/runtime";
import { sesEmailTransportRegistryLayer } from "@krak-stack/notifications/transport/email-ses";

const pgClientLayer = Layer.unwrap(
  Effect.gen(function* () {
    const url = yield* Config.Redacted("DATABASE_URL");
    return PgClient.layer({ url });
  }),
);

// This adapter layer supplies NotificationTransportRegistry for "email".
const transportRegistryLayer = sesEmailTransportRegistryLayer;

const runtimeLayer = NotificationRuntime.makeLayer({
  schedulerIntervalMillis: 10_000,
}).pipe(
  Layer.provide(transportRegistryLayer),
  Layer.provide(ReminderHandlerRegistry.emptyLayer),
);

export const notificationsLayer = notificationWorkersLayer.pipe(
  Layer.provideMerge(runtimeLayer),
  // Acquire the migrated service before any worker loop starts.
  Layer.provideMerge(NotificationService.layer),
  Layer.provide(pgClientLayer),
);
```

## Description

`@krak-stack/notifications` is the default backend for new durable notification systems. It combines package-owned PostgreSQL migrations and CRUD operations with an Effect `PersistedQueue`, delivery and reminder workers, a due-work scheduler, and optional SES or SMTP transports.

The backend stays Effect-only: it does not depend on React, TanStack or registry.
For optional React screens, protected administrative APIs and Effect Atom helpers,
see [Administration](/docs/notifications-administration).



## Responsibility matrix

| Concern              | `@krak-stack/notifications` owns                                                                                                 | The application owns                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Storage              | Package migrations; inbox CRUD; preference and suppression CRUD; delivery, attempt, reference, publication, and reminder records | Database provisioning, backups, retention policy, and one shared `PgClient` layer                    |
| Delivery runtime     | Effect `PersistedQueue` jobs, retries, reconciliation, scheduler, delivery workers, and reminder workers                         | Process topology, transport credentials, monitoring, and operational alerts                          |
| Security and scope   | Scope-aware service inputs and Effect schemas                                                                                    | Authentication, authorization, trusted recipient/organization/workspace scope, and tenant isolation  |
| Product policy       | Transactional-versus-notification preference behavior and one-shot reminder execution                                            | Recipient selection, event policy, recurrence, digest membership and cadence, and legal requirements |
| Content              | Persisted rendered snapshots and provider-neutral email payload validation                                                       | Templates, rendering, localization, links, and branding                                              |
| Application boundary | Server-side Effect services                                                                                                      | HTTP APIs, handlers, atoms, routes, UI state, and cache invalidation                                 |
| Providers            | Transport contract plus SESv2, SMTP, APNs, and FCM adapters                                                                      | Provider choice, accounts, credentials, sender identities, and deliverability policy                 |

> Never accept a recipient, organization, or workspace identifier from the browser as trusted scope. Derive scope from the authenticated server context before calling the package.

## One publication model

Use `NotificationService.publish()` for external addresses, contact-associated
recipients and account-linked recipients. A delivery's `recipient` snapshot and
explicit `policy` are independent of its account/organization/workspace scope.
Contacts require no login account; creating or linking one never grants consent.

Transactional receipts, account security notices and consent-based newsletters use
the same ledger and runtime. Marketing requires explicit scoped, address-bound
consent; optional notifications respect applicable consent, account opt-out and
preferences. Suppression wins over permission. The host owns message classification,
trusted recipient resolution and authorization—not caller-supplied scope.

The optional `/integration` adapter has separate publish, inspect, cancel and retry
permissions plus mandatory host authorization. `/consent` records audited evidence;
publication never creates it. Existing `queueEmail` calls remain deprecated
compatibility translation, with stable queued IDs and policies. See the
[canonical publication guide](https://github.com/krakcons/krakstack/blob/main/packages/notifications/PUBLICATION.md)
for examples, transaction/replay contracts and the breaking-release retirement path.

## Notes d’installation

Install the backend with the Effect PostgreSQL driver:

Install only the optional email provider used by the application:

```bash
# Amazon SESv2
bun add @aws-sdk/client-sesv2

# Or SMTP through Nodemailer
bun add nodemailer
```

The package exports its service from `@krak-stack/notifications`, runtime from `/runtime`, transport contract from `/transport`, provider-free email schema from `/transport/email`, and provider adapters from `/transport/email-ses` and `/transport/email-smtp`.

## Compose one shared PostgreSQL client

Use the same `PgClient` layer and pool for `NotificationService`, `NotificationRuntime`, and the queue. Immediate publication allocates the ledger row, attempt row, and queue job in one contextual SQL transaction; a second client layer would break that atomic boundary.

This complete SES composition runs package migrations, supplies the transport registry, and starts the delivery worker, reminder worker, and built-in scheduler:



Keep `notificationsLayer` alive in a scoped server or worker runtime. `Layer.provideMerge(NotificationService.layer)` completes package migrations before acquiring the worker layer. `notificationWorkersLayer` then forks all three built-in loops: delivery, reminders, and scheduling. Register application reminder handlers with `ReminderHandlerRegistry.layer([...])` instead of `emptyLayer` when one-shot reminders are used.

Custom providers implement `NotificationTransport` and are collected by channel in a registry:

```ts
import { NotificationTransportRegistry } from "@krak-stack/notifications/transport";

const transportRegistryLayer = NotificationTransportRegistry.layer([
  emailTransport,
  smsTransport,
]);
```

Only one transport can be registered for a channel. Do not register SES and SMTP together under `email`.

## Run notifications from cron

With notifications SDK 0.3.0 and Effect 4.1.0, call
`NotificationRuntime.runBatch()` instead of keeping `notificationWorkersLayer`
alive. Use the same SQL pool and transport registry. Acquire the migrated domain
service before constructing the runtime; deployed jobs can use
`NotificationService.layerWithoutMigrations` after web migrations complete.

The defaults run two passes 30 seconds apart, stop starting work after 50 seconds,
and allow 10 seconds of shutdown grace. Empty queues stop each pass without
interrupting active provider calls. The result includes per-run delivery
outcomes, completed reminder jobs, elapsed time and stop reason. Runtime or
storage failures fail the command; provider retries remain durable for a later
pass or invocation. Hard shutdown remains at least once.

Schedule one container command every minute (`* * * * *`), forbid overlapping
jobs, disable infrastructure retries and allow a 90-second execution deadline.
Startup and backlog make the 30-second cadence approximate. Stop RC-era workers
and pause old web publishers before migrations upgrade Effect's queue schema;
use a maintenance cutover, not a mixed-runtime rolling deployment. Never run RC and stable
workers together against the upgraded queue. Application code owns the command
and process entry point, not the SDK or infrastructure scheduler.

## Publish a durable notification

The application selects the recipient, resolves trusted scope and locale, renders the content, and passes immutable snapshots to `publish`:

```ts
import { Effect } from "effect";
import { NotificationService } from "@krak-stack/notifications";

const publishApplicationApproved = Effect.gen(function* () {
  const notifications = yield* NotificationService;

  return yield* notifications.publish({
    idempotencyKey: `application:${applicationId}:approved:v1`,
    scope: {
      recipientUserId: user.id,
      organizationId: organization.id,
      workspaceId: workspace.id,
    },
    eventKey: "application.approved",
    eventVersion: 1,
    inbox: {
      locale: user.locale,
      title: rendered.inboxTitle,
      description: rendered.inboxDescription,
      href: `/applications/${applicationId}`,
      metadata: { applicationId },
    },
    deliveries: [
      {
        key: "email",
        channel: "email",
        purpose: "notification",
        template: "application-approved@1",
        recipientAddress: user.email,
        recipientName: user.name,
        payloadVersion: 1,
        payload: {
          subject: rendered.emailSubject,
          text: rendered.emailText,
          html: rendered.emailHtml,
        },
        references: [{ namespace: "application", value: applicationId }],
      },
    ],
  });
});
```

One delivery row represents one recipient. The email adapter derives the destination from `recipientAddress` and `recipientName`; `EmailPayloadV1` deliberately has no `to`, `cc`, or `bcc`. Use one publication delivery per recipient.

`purpose: "notification"` applies preferences, account-wide email opt-outs, and active endpoint suppressions. `purpose: "transactional"` bypasses preferences and account email opt-outs, but endpoint suppressions still apply. The application decides which events are legally or operationally transactional.

## Unsubscribe from optional emails

The notifications SDK supports account-wide email unsubscribe through
`@krak-stack/notifications/unsubscribe`. An opt-out stops all optional email
notifications across event types, organizations, and workspaces, even when an
event-specific preference is enabled. It follows the user account if its email
address changes. Transactional emails, other channels, and in-app notifications
remain unchanged.

Compose the optional module with the migrated notification service and the same
PostgreSQL pool used by the runtime:

```ts
import { Config, Effect, Layer } from "effect";
import { NotificationService } from "@krak-stack/notifications";
import { EmailUnsubscribe } from "@krak-stack/notifications/unsubscribe";

const unsubscribeLayer = Layer.unwrap(
  Effect.gen(function* () {
    return EmailUnsubscribe.makeLayer({
      secret: yield* Config.Redacted("NOTIFICATION_UNSUBSCRIBE_SECRET"),
      endpoint: yield* Config.NonEmptyString("NOTIFICATION_UNSUBSCRIBE_URL"),
      audience: "my-app:production",
    });
  }),
).pipe(Layer.provideMerge(NotificationService.layer));
```

Use a server-only, securely generated secret of at least 32 characters and an
absolute HTTPS endpoint such as
`https://app.example.com/notifications/unsubscribe`. Changing the secret
invalidates existing links. The audience must identify this application and
environment. Tokens expire after 180 days by default; configure `tokenTtlMillis`
to cover scheduling delays and the supported lifetime of sent mail.

Before rendering an optional account email, create a link for the trusted
recipient:

```ts
const unsubscribeUrl =
  yield *
  EmailUnsubscribe.use((unsubscribe) =>
    unsubscribe.createLink({ recipientUserId: user.id }),
  );
```

Pass that URL and `m.notification_unsubscribe_footer({}, { locale: user.locale })`
to the application's escaped text/HTML template renderer. Include the link in
both footers and also persist `unsubscribeUrl` alongside `subject`, `text`, and
`html` in the email payload. SES and SMTP then add `List-Unsubscribe` and
`List-Unsubscribe-Post: List-Unsubscribe=One-Click`. Existing payload version 1
without the URL remains compatible. Reuse the original snapshot and link for
idempotent replays. Do not add unsubscribe links to authentication or
transactional mail.

The [application route example](https://github.com/krakcons/krakstack/blob/main/src/agent-examples/notification/unsubscribe.tsx)
provides an unhydrated English/French confirmation form and both public HTTP
handlers. It is an integration example, not a live route on this documentation
site. Replace workspace imports with the public SDK subpath when adopting it.

- **GET** validates the token and shows confirmation, without writing anything.
  Email link scanners must not cause unsubscribe actions.
- **POST** accepts `List-Unsubscribe=One-Click` as URL-encoded or multipart form
  data, then calls `EmailUnsubscribe.unsubscribe({ token })`. No login, cookies,
  CAPTCHA, redirect, or additional confirmation is required.
- Successful and repeated requests return 200/204. Invalid/expired tokens return
  400; persistence or crypto failures return 503, not a false success.
- Use only the signed token's recipient, never a separate browser-supplied user
  ID or the current session. Exempt only these routes from session CSRF and
  locale redirects; keep the rest of the application protected.
- Configure DKIM to cover both unsubscribe headers and inspect a delivered
  message to verify this. The mailbox provider decides whether to display its
  native unsubscribe action.
- Disable caching and referrer leakage, keep third-party scripts off the page,
  bound request sizes, and redact tokens/URLs from access logs and telemetry.
  Signed claims are encoded, not encrypted; forwarded links can unsubscribe the
  original account.

Authenticated settings handlers can call
`NotificationService.unsubscribeEmail({ recipientUserId })` directly and inspect
`getEmailSubscription({ recipientUserId })`. These operations require trusted,
account-level authorization: organization roles alone do not authorize global
consent changes. A null `unsubscribedAt` means there is no account opt-out, not
that individual preferences or endpoint suppressions permit sending.

The package checks account opt-outs at publication and immediately before
dispatch, including scheduled and retrying work. Mail already being dispatched
or accepted by a provider cannot be recalled. Direct dispatch still performs no
consent lookup. Preferences and address suppressions remain separate; resetting
them does not resubscribe an account. No public resubscribe token is provided.

## Configure SES or SMTP

The SES adapter reads these server variables:

```dotenv
SES_REGION=ca-central-1
SES_ACCESS_KEY_ID=...
SES_SECRET_ACCESS_KEY=...
NOTIFICATION_EMAIL_FROM=no-reply@example.com
```

Use `sesEmailTransportRegistryLayer` from `@krak-stack/notifications/transport/email-ses`. This release supports explicit SES access keys; AWS default-chain credentials and session tokens are not yet supported.

To print emails to the server console instead of sending them, opt in at your application's composition root:

```ts
import { NotificationTransportRegistry } from "@krak-stack/notifications/transport";
import { ConsoleEmailTransport } from "@krak-stack/notifications/transport/email-console";
import { sesEmailTransportRegistryLayer } from "@krak-stack/notifications/transport/email-ses";

const transportRegistryLayer =
  process.env.NODE_ENV === "development"
    ? NotificationTransportRegistry.layer([ConsoleEmailTransport])
    : sesEmailTransportRegistryLayer;
```

Provide this registry to the direct dispatcher or queued runtime. Queued email still needs running delivery workers and a development database. Use only local test data: console output includes the email body and may contain verification codes or reset links.

For SMTP, replace the registry layer in the composition example:

```ts
import { smtpEmailTransportRegistryLayer } from "@krak-stack/notifications/transport/email-smtp";

const transportRegistryLayer = smtpEmailTransportRegistryLayer;
```

The SMTP adapter reads the following variables, requires TLS, and verifies the connection when its layer starts:

```dotenv
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASSWORD=...
EMAIL_SENDER_ADDRESS=no-reply@example.com
```

Both adapters accept rendered `subject`, `text`, optional `html`, optional `from`, and optional `replyTo` through email payload version 1. At least one of `text` or `html` is required.

## Scheduled delivery, retries, and reminders

For native push configuration, see the next section. Email and push use the same
ledger, scheduler, retry policy, and worker runtime; no separate push queue or
workflow engine is required.

Future deliveries and retries remain in the package ledger until `NotificationRuntime.enqueueDue` runs. Scheduled delivery therefore requires the built-in scheduler, either through `notificationWorkersLayer` as shown above or by running `NotificationRuntime.runScheduler` yourself. Starting only the delivery worker does not enqueue future work.

Provider and reminder-handler side effects are **at least once**. A process can crash after a provider accepts a message but before the success transaction commits, so the same dispatch generation can run again. Use the stable dispatch or queue job ID for provider idempotency when the provider supports it.

One-shot reminders persist a versioned handler key and payload, then run through the reminder queue. The package owns scheduling, retry, rescheduling, cancellation, and worker execution for that one invocation. The application chooses recurrence rules, creates the next occurrence, and decides which events belong in a digest.

## Configure native push with APNs and FCM

Use `/transport/push` for `PushPayloadV1` and `makePushTransport`,
`/transport/push-apns` for `ApnsPushTransport`, and `/transport/push-fcm` for
`FcmPushTransport`. Register one composite transport under `push`, not two
competing transports for that channel:

```ts
import { Effect, Layer } from "effect";
import { BunHttpClient } from "@effect/platform-bun";
import { ApnsPushTransport } from "@krak-stack/notifications/transport/push-apns";
import { FcmPushTransport } from "@krak-stack/notifications/transport/push-fcm";
import { makePushTransport } from "@krak-stack/notifications/transport/push";
import { NotificationTransportRegistry } from "@krak-stack/notifications/transport";

const apnsLayer = ApnsPushTransport.layerWithClient.pipe(
  Layer.provide(BunHttpClient.layerOptions({ protocol: "http2" })),
);

const pushRegistry = Layer.unwrap(
  Effect.gen(function* () {
    const apns = yield* ApnsPushTransport;
    const fcm = yield* FcmPushTransport;
    return NotificationTransportRegistry.layer([
      makePushTransport({ apns, fcm }),
    ]);
  }),
).pipe(Layer.provide(Layer.merge(apnsLayer, FcmPushTransport.layer)));
```

Install `@effect/platform-bun` for this Bun example. On Node, install
`@effect/platform-node` and use `ApnsPushTransport.layer` instead of `apnsLayer`.
The optional Node client is loaded only when acquiring that default layer.
APNs requires HTTP/2; do not use Bun's Node/Undici shim. Supply `pushRegistry` as
`transportRegistryLayer` in the shared PostgreSQL composition above. Workers can
live inside a long-running API process; a separate deployment is not required.

Set these server-only credentials in the dispatching process:

| Provider | Required configuration                                          | Optional configuration               |
| -------- | --------------------------------------------------------------- | ------------------------------------ |
| APNs     | `APNS_TEAM_ID`, `APNS_KEY_ID`, `APNS_TOPIC`, `APNS_PRIVATE_KEY` | `APNS_SANDBOX` (defaults to `false`) |
| FCM      | `FCM_PROJECT_ID`, `FCM_CLIENT_EMAIL`, `FCM_PRIVATE_KEY`         | None                                 |

`APNS_TOPIC` is the iOS bundle ID. Private keys are PKCS#8 PEM contents; actual
newlines and literal `\n` escapes are supported. Use APNs sandbox for
development-signed iOS apps and production for TestFlight/App Store apps. Do not
mix tokens from both environments in one audience. Enable Firebase Cloud
Messaging HTTP v1 and grant the service account messaging permission. Publishers
that only queue deliveries do not need provider credentials.

Persist one delivery per installation with `channel: "push"`, `payloadVersion: 1`,
the current device token in `recipientAddress`, and a rendered payload:

```ts
const payload = {
  provider: "apns", // Use "fcm" for Android.
  title: "Rendered title",
  body: "Rendered body",
  data: { url: "/news/1" },
  androidChannelId: "updates", // Optional; the Android app must create it.
};
```

Payload data contains string values. The package never derives a destination from
it. Without an Android channel override, the native fallback channel applies.
The application owns installation authentication, token registration/rotation,
permissions, channel creation, localization, foreground display, and tap navigation.
Delivery-only publications may use a null `recipientUserId`; the application must
then enforce device preferences, including a final eligibility check before send.

Only explicit invalid-token responses set `invalidRecipient: true` on
`NotificationTransportPermanent`. Clear a stored token only if it still matches
the failed delivery; payload and sender/topic errors must not erase newer tokens.
OAuth refresh is shared across concurrent FCM sends. Retryable responses preserve
`Retry-After`; FCM quota errors wait at least one minute. Provider acceptance is
not proof of display. Validate with a physical-device smoke test; package release
tests use fake HTTP clients and never send live pushes.

## Database and migration ownership

`NotificationService.layer` runs package domain migrations before exposing the service. The package owns:

- `notifications`
- `notification_settings`
- `notification_deliveries`
- `notification_delivery_attempts`
- `notification_delivery_references`
- `notification_suppressions`
- `notification_reminders`
- `notification_publications`
- `notification_email_unsubscribes`
- `krakstack_notification_migrations`

Effect `PersistedQueue` owns `krakstack_notification_jobs` and `krakstack_notification_jobs_migrations`.

Queue startup currently runs Effect DDL when the service or runtime layer constructs its persisted queue. `NotificationService.layerWithoutMigrations` skips the package's domain migration runner, but it does not disable this queue startup DDL. If deployment roles cannot run DDL, pre-provision both domain and queue objects and validate this behavior against the installed Effect version.

Exclude all package-owned domain, queue, and migration tables from the application's Drizzle migration input and generation. If the application defines read-only mappings for those tables, configure Drizzle Kit so it does not manage them. Do not let two migration systems alter the same tables.

## Adopt legacy notification tables

The package migrations are designed to adopt the three tables previously installed by `notification-persistence` without discarding their data. Use this cutover sequence:

1. Back up and preserve `notifications`, `notification_settings`, and `notification_deliveries`; do not drop or recreate them.
2. Stop every application-owned notification relay and worker before starting the package runtime. Old and new workers must never claim the same deliveries concurrently.
3. Remove package-owned tables from the application's Drizzle migration input. Keep the existing rows in PostgreSQL, but let the package own their future schema history.
4. Start `NotificationService.layer` with the shared `PgClient` so its additive migrations can adopt the existing schema before package workers start.
5. Move application-specific delivery correlations to `notification_delivery_references` with stable namespaces. The migration imports compatible `notification_delivery_correlations` columns for `application`, `opportunity`, and `organization`; migrate any other correlation shape explicitly.
6. Validate counts and statuses, then start `notificationWorkersLayer` and monitor the first scheduler and worker passes.

During adoption, legacy `processing` deliveries that have no current Effect queue job become due `retrying` rows when attempt budget remains, or `failed` rows when it is exhausted. Legacy claims are cleared. Disabled rows from a compatible `email_preferences` table are imported as email suppressions for `purpose: "notification"`; enabled rows do not need an override because notification delivery defaults to enabled.

## Use direct mode for authentication mail

KrakAuth-like OTP, verification, and password-reset email often needs a simple inline provider call rather than an inbox or durable ledger. Direct mode reuses the same transport registry without PostgreSQL or a queue:

```ts
import { Effect, Layer } from "effect";
import {
  DirectNotificationDispatcher,
  dispatchDirect,
} from "@krak-stack/notifications/direct";
import { sesEmailTransportRegistryLayer } from "@krak-stack/notifications/transport/email-ses";

const directEmailLayer = DirectNotificationDispatcher.layer.pipe(
  Layer.provide(sesEmailTransportRegistryLayer),
);

const sendPasswordReset = dispatchDirect({
  scope: {
    recipientUserId: user.id,
    organizationId: null,
    workspaceId: null,
  },
  eventKey: "auth.password-reset",
  eventVersion: 1,
  channel: "email",
  template: "password-reset@1",
  recipientAddress: user.email,
  recipientName: user.name,
  payloadVersion: 1,
  payload: {
    subject: rendered.subject,
    text: rendered.text,
    html: rendered.html,
  },
}).pipe(Effect.provide(directEmailLayer));
```

Direct mode has no persistence, retry scheduling, inbox record, delivery history, preference lookup, or suppression lookup. The calling authentication flow must decide how a provider failure affects the request and must avoid claiming durable delivery guarantees.

## Keep application APIs and UI scoped

For application inbox APIs, wrap `NotificationService` methods in handlers that derive the actor and scope from trusted authentication context. Return only records authorized for that scope, and invalidate the matching client query after mutations. The optional protected backend groups and React administration views are covered in [Administration](/docs/notifications-administration); they do not create application routes or confer authorization.

For a source-installed UI, use the backend-neutral menu:

```bash
bunx shadcn@latest add @krak-stack/notification-menu
```

`NotificationMenu` receives already-authorized records and reports IDs through controlled callbacks. The application maps package inbox records to the component, owns navigation, and supplies localized notification content and product branding.

## Production checklist

- Use one shared `PgClient` pool for service, runtime, and queues.
- Run package migrations before package workers and exclude package tables from Drizzle migrations.
- Run the built-in scheduler wherever scheduled delivery or retries are enabled.
- Treat provider and reminder side effects as at-least-once.
- Authorize every inbox, preference, suppression, delivery, and reminder operation at the server boundary.
- Render and localize snapshots before publication; keep template versions in application source.
- Monitor terminal failures, stale-job reconciliation, queue depth, provider limits, and sender reputation.
- Test English and French content, migration adoption, and crashes around provider acceptance.
- Never log credentials or sensitive message bodies.

## Related references

- [Notification menu](/docs/notification-menu)
- [Administration](/docs/notifications-administration)
- [Package README](https://github.com/krakcons/krakstack/tree/main/packages/notifications#readme)
