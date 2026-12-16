# End-to-end services

Start with an Effect service that can run without HTTP or UI. Add an
`HttpApiGroup` when a browser or another process needs to call it. The host
registers that group in its root API, provides the runtime dependencies, and
decides how pages render. **Docs** is the read-only example; **Assets** adds
tenant authorization, persistence, mutations, and durable workflows.

For registry items, list host-provided Effect services in
`meta.layerDependencies`. These appear under **Services to provide**: the name
is the service, and the host supplies its implementation with `Layer.provide`.
Use `meta.conditionalLayerDependencies` for services needed only by particular
features, such as durable subscribers. Neither field affects what the registry
CLI installs. Keep package installs in `dependencies` and registry installs in
`registryDependencies`.

## Document a service or library

Keep plain Markdown descriptions (`description.en.md`, `description.fr.md`)
and a shared `usage.ts` beside the service implementation. Put page metadata
and any `meta.install.packages` override in `registry-item.json`. If the source
install has a different name from the docs slug, set `meta.install.registryItem`.
`bun run docs:build` uses the
[shared registry docs loader](/docs/docs/registry-items) to generate Installation
and Usage. When both install methods are available, the selected method
determines which import paths the example shows. For a custom guide, write
those sections directly in Markdown instead of providing `install` and
`usage.ts`. Keep detailed workflows and configuration in the description;
service guides do not mount live previews. See
[Events](../src/services/events/description.en.md) and
[Speech](../src/services/speech/description.en.md).

Libraries use the same files under `src/lib/<feature>/`. List the item in
`registry.catalog.json` only if it supports shadcn installs. For source-only
libraries with shared usage, set `meta.install.registryItem` and omit
`meta.install.packages`.
If both install methods are available, use source imports in `usage.ts` and
map them to package subpaths in `meta.install.imports`. Keep install targets explicit
so moving registry metadata doesn't change consumer import paths. See
[CloudNativePG](../src/lib/providers/cnpg/description.en.md).

### Build item docs in another project

See [Docs → Registry Items](../public/content/en/docs/registry-items.md) for the
shared build script and file conventions.

## Organize by boundary

| Where                                          | Owns                                                                                                                                                 | Examples                                                                                                             |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `schema.ts`                                    | Effect schemas and inferred types for inputs and results                                                                                             | [Docs](../src/services/docs/schema.ts), [Assets API](../src/services/assets/api.schema.ts) |
| `index.ts`                                     | `Context.Service`, domain operations, and dependency layers. No browser or HTTP request objects.                                                     | [Docs](../src/services/docs/index.ts), [Assets](../src/services/assets/index.ts) |
| `api.group.ts`                                 | Endpoint paths, schemas, errors, and OpenAPI annotations. Safe for typed clients to import.                                                          | [Docs](../src/services/docs/api.group.ts), [Assets](../src/services/assets/api.group.ts) |
| HTTP handlers                                  | Bind the group to service operations, map errors, and enforce request policy. Use `api.builder.ts` when the implementation warrants a separate file. | [Site API builder](../src/lib/api-builder.ts), [Assets handlers](../src/services/assets/api.builder.ts) |
| `client/`                                      | Typed HTTP client, query keys, mutations, and invalidation. No filesystem, database, or storage implementation imports.                              | [Docs client](../src/services/docs/client.ts), [Assets client](../src/services/assets/client/index.ts) |
| `client/components/`                           | Shared behavior and renderer-specific views. Host routes own page layout, redirects, and app-specific content.                                       | [Docs React and HTML](../src/services/docs/components), [Asset Table](../src/services/assets/client/components/asset-table) |

Add only the files you need. For shared React and HTML components, follow the
[multi-platform component guide](multi-platform-component-style.md).

## Register services in the root API

Declare groups before the root `.prefix("/api")`. Bind each group against that
same `Api`, then pass it to both `HttpApiBuilder.layer` and `HttpApiScalar.layer`.
The builder serves the endpoints; Scalar renders the contract. Mounting an
independent router layer does not add its endpoints to the root OpenAPI spec.

```ts
// api.ts — example host with public Docs and authenticated Assets
import { ActorRequired } from "@krak-stack/auth/server";
import { AssetsApiGroup } from "@krak-stack/registry/assets/api";
import { DocsApiGroup } from "@krak-stack/registry/docs/api";
import { HttpApi } from "effect/http-api";

export const Api = HttpApi.make("AppApi")
  .add(AssetsApiGroup.middleware(ActorRequired()))
  .add(DocsApiGroup)
  .prefix("/api");
```

```ts
// api-builder.ts — handler bindings; provide host layers at composition time
import { Assets } from "@krak-stack/registry/assets";
import { Docs } from "@krak-stack/registry/docs";
import { HttpApiBuilder } from "effect/http-api";
import { Api } from "./api";

export const docsHandler = HttpApiBuilder.group(Api, "docs", Docs.apiHandlers);
export const assetsHandler = HttpApiBuilder.group(Api, "assets", (handlers) =>
  handlers.handleAll(Assets.apiHandlers()),
);
```

Provide `Docs.layer({ contentDir })` and a filesystem layer to the Docs handler.
For Assets, supply the service and workflow dependencies and the host's
[verified actor middleware](#currentactor-and-access).

Use one HTTP handler for `/api/*`. With the usual site paths, `/api/docs` serves
Scalar, `/api/openapi.json` serves the root spec, and `/api/docs/document` is
a live Docs endpoint. **Do not also mount standalone routes for groups already
registered in the root API.** `Docs.apiLayer()` was removed; `Assets.apiLayer()`
remains an alternative for hosts that do not use a root `HttpApi`.

## CurrentActor and access

[`CurrentActor`](../src/lib/access/index.ts) is a **request-scoped Effect
service**, not a session store or a value sent by the browser. It carries the
verified principal (a user or an API key), the verified organization ID (or
`null` for an unscoped actor), and the actor's effective permission set. The
host's Auth middleware verifies the credentials; `ActorRequired()` and
`ActorRequired.layer(Access)` supply `CurrentActor` to protected handlers.
Keep public groups like Docs outside middleware intended for protected routes.

**`Access` is the host's policy definition.** Define project actions and
which roles grant them with `defineProjectAccess`. The middleware resolves
grants from verified roles and, for API keys, applies the key's grant limits.
The result is a set of qualified permission IDs such as `courses:asset:read`.
Handlers check those grants, not role names. For an app-owned operation,
`withPolicy(Access.permission("asset:read"))` runs the permission check before
the operation; the operation must still scope its lookup to the actor's
organization and check any resource-specific policy.

**Assets maps the host's grants to its own operations.** `Assets.apiHandlers()`
expects the default `AssetsAccess` grants. If the host already defines
`asset:read` in its project policy, pass a matrix instead:

```ts
import { AssetsAccess } from "@krak-stack/registry/assets/access";

// Access is the host's project access definition.
const assetAccess = AssetsAccess.fromMatrix({
  list: Access.qualify("asset:read"),
  read: Access.qualify("asset:read"),
});
// In the assets group binding: handlers.handleAll(Assets.apiHandlers(assetAccess))
```

This matrix is read-only: omitted operations are denied. The
[Assets HTTP handlers](../src/services/assets/api.builder.ts) take tenant
scope from `CurrentActor`, not from request input, and check the required
grant before storage access. For access to an individual attachment, verify
both permission to the parent record and its relationship to the attachment.
Client-side permission flags only control the UI; they never authorize a
request. Workers receive validated actor and tenant identifiers in their
workflow payloads rather than depending on a live request context.

## Follow the data to the UI

- **Docs:** Publish Markdown under `public/content/<locale>/`. On a page
  request, call `docs.document(locale, slug)` directly on the server. The host
  sends page-level `404` or `301` responses based on `page` and `redirectTo`;
  the document API returns those values as data. React passes `initialData`
  into `<Docs>`; Effect UI HTML provides `Docs.documentQueryLayer` during SSR
  and hydrates with `docsBrowserDocumentLayer`. Search starts with the navigation
  links. Opening search loads the compressed, cacheable `/api/docs/search-index`
  for the active locale. The browser filters it locally and falls back to
  `/api/docs/search` only if the index request fails.
  See the [React](../src/services/docs/components/react/usage.tsx) and
  [HTML](../src/services/docs/components/html/usage.ts) integrations.
- **Assets:** The browser uses `AssetsClient` and the shared asset library
  queries and commands. An upload reserves an asset, sends bytes to the
  signed upload URL, then asks the API to finalize it. The server checks
  the verified actor and organization; the
  [durable workflow](../src/services/assets/workflows.ts) handles scan and
  publication. The client refreshes the relevant asset queries as state
  changes. Keep storage credentials and storage internals server-side.
  See the [Assets integration guide](assets.md#api-composition)
  for runtime layers, upload lifecycle, and renderer setup.

## Events and sessions

Events history is opt-in. Add `EventsApiGroup` from
`@krak-stack/registry/events/api` to the host API before `.prefix("/api")`
and attach the host's verified actor middleware. Bind it against that same API:

```ts
import { eventsApiHandlers } from "@krak-stack/registry/events/api-builder";

export const eventsHandler = HttpApiBuilder.group(Api, "events", (handlers) =>
  handlers.handleAll(
    eventsApiHandlers({
      analyticsRead: Access.qualify("analytics:read"),
      auditRead: Access.qualify("audit:read"),
    }),
  ),
);
```

Import `EventsReporting` from `@krak-stack/registry/events/reporting` and wire
`HttpRouter.provideRequest(EventsReporting.layer({ serviceName }))` into the
API layer. Use the same PostgreSQL database and service name as Events
ingestion. Run the existing Events migrations
first; sessions are derived from events. The default handlers only read the
verified actor's organization. Hosts with a different visibility policy can
bind their own handlers against the same group, applying their policy before
pagination and aggregation.

In Effect UI HTML, provide `eventsBrowserQueryLayer(origin)` from
`@krak-stack/registry/events/queries` once at the browser root. The React
components use the same-origin API by default. `EventsTable`, `SessionsTable`,
and `SessionDetails` own their Effect UI queries. Lists open on the first page
with 20 rows by default; pass `initialState` only to restore a deep link. The
host handles navigation or URL updates on emitted events. No fetched rows or
query results are passed through the route.

`scopeKey` is an opaque, redacted client cache key for the active identity and
organization. It is not sent to the API and does not grant access. Change it
and remount the view after an account or organization switch. For authenticated
SSR, supply request-scoped query layers and never share snapshots across users.

All views include English and French defaults. Pass optional, locale-keyed
`messages` to override only the strings you need. See the
[Events Table](../src/services/events/client/components/events-table/html/usage.ts),
[Sessions Table](../src/services/events/client/components/sessions-table/html/usage.ts),
and [Session Details](../src/services/events/client/components/session-details/html/usage.ts)
examples.

### Audit log without analytics reporting

Register `EventsAuditApiGroup` instead of `EventsApiGroup` to expose only
`GET /api/events/audit`, under the same `events` group. Attach the host's
verified actor middleware just as for the full group. Bind
`handlers.handle("listAudit", makeListAuditHandler(Access.qualify("audit:read")))`
and provide the host's existing SQL-backed `Events` service with
`HttpRouter.provideRequest`. You don't need `EventsReporting`, browser tracking,
or new migrations.

The handler uses the verified active organization and requires the host's
qualified audit permission. Analytics permission doesn't grant audit access.
It accepts the existing `EventQuery` and returns the same pagination and
record shape used by `AuditLogTable`, with only the fields the table uses.
Custom event properties and trace metadata are not returned.

Render `AuditLog` from `@krak-stack/registry/events/audit-log/react` or
`@krak-stack/registry/events/audit-log/html`. It owns fetching, filters, paging,
and retry. HTML hosts provide `auditLogBrowserQueryLayer(origin)` at the app
root, or use the `AuditLog` query service's `.toLayer(...)` with their own
authenticated HTTP client.

```tsx
import { AuditLog } from "@krak-stack/registry/events/audit-log/react";

<AuditLog
  scopeKey={scopeKey}
  events={actionLabels}
  messages={{ en: { title: "Activity history" } }}
/>;
```

In an HTML view, the equivalent minimal call is
`AuditLog(h, { props: { scopeKey } })`. Like the event and session lists, it
defaults to the first page with 20 rows. Pass `initialState` for deep links
and listen for state changes only if the route needs URL synchronization.
Apps such as Kokobi's Courses and Learning
can keep their existing event labels and qualified permissions. When migrating
from `/api/audit`, keep the old route until existing consumers switch.

## Verify the boundaries

Test the service without HTTP first. Then exercise the host's API wiring:
verify that OpenAPI lists the expected endpoints and that the router actually
serves them. For Docs, cover locale, canonical redirects, and missing pages.
For Assets, cover cross-tenant denial and permission checks, then verify
upload and publication state transitions separately from the UI.
