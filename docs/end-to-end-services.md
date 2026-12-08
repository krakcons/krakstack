# End-to-end services

Start with an Effect service that can run without HTTP or UI. Add an
`HttpApiGroup` when a browser or another process needs to call it. The host
registers that group in its root API, provides the runtime dependencies, and
decides how pages render. **Docs** is the read-only example; **Assets** adds
tenant authorization, persistence, mutations, and durable workflows.

## Organize by boundary

| Where | Owns | Examples |
| --- | --- | --- |
| `schema.ts` | Effect schemas and inferred types for inputs and results | [Docs](../src/services/docs/schema.ts), [Assets](../packages/assets/src/schema.ts) |
| `index.ts` | `Context.Service`, domain operations, and dependency layers. No browser or HTTP request objects. | [Docs](../src/services/docs/index.ts), [Assets](../packages/assets/src/index.ts) |
| `api.group.ts` | Endpoint paths, schemas, errors, and OpenAPI annotations. Safe for typed clients to import. | [Docs](../src/services/docs/api.group.ts), [Assets](../packages/assets/src/api.group.ts) |
| HTTP handlers | Bind the group to service operations, map errors, and enforce request policy. Use `api.builder.ts` when the implementation warrants a separate file. | [Site API builder](../src/lib/api-builder.ts), [Assets handlers](../packages/assets/src/api.builder.ts) |
| `client.ts`, and queries or commands as needed | Typed HTTP client, query keys, mutations, and invalidation. No filesystem, database, or storage implementation imports. | [Docs client](../src/services/docs/client.ts), [Assets client](../packages/assets/src/client.ts) |
| `components/` | Shared behavior and renderer-specific views. Host routes own page layout, redirects, and app-specific content. | [Docs React and HTML](../src/services/docs/components), [Asset Table](../packages/assets/src/components/asset-table) |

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
import { AssetsApiGroup } from "@krak-stack/assets/api";
import { DocsApiGroup } from "@krak-stack/registry/docs/api";
import { HttpApi } from "effect/http-api";

export const Api = HttpApi.make("AppApi")
  .add(AssetsApiGroup.middleware(ActorRequired()))
  .add(DocsApiGroup)
  .prefix("/api");
```

```ts
// api-builder.ts — handler bindings; provide host layers at composition time
import { Assets } from "@krak-stack/assets";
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
import { AssetsAccess } from "@krak-stack/assets/access";

// Access is the host's project access definition.
const assetAccess = AssetsAccess.fromMatrix({
  list: Access.qualify("asset:read"),
  read: Access.qualify("asset:read"),
});
// In the assets group binding: handlers.handleAll(Assets.apiHandlers(assetAccess))
```

This matrix is read-only: omitted operations are denied. The
[Assets HTTP handlers](../packages/assets/src/api.builder.ts) take tenant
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
  and hydrates with `docsBrowserDocumentLayer`. The browser uses the typed
  client for search and for article reads that weren't already hydrated.
  See the [React](../src/services/docs/components/react.usage.tsx) and
  [HTML](../src/services/docs/components/html.usage.ts) integrations.
- **Assets:** The browser uses `AssetsClient` and the shared asset library
  queries and commands. An upload reserves an asset, sends bytes to the
  signed upload URL, then asks the API to finalize it. The server checks
  the verified actor and organization; the
  [durable workflow](../packages/assets/src/workflows.ts) handles scan and
  publication. The client refreshes the relevant asset queries as state
  changes. Keep storage credentials and storage internals server-side.
  See the [Assets integration guide](../packages/assets/README.md#api-composition)
  for runtime layers, upload lifecycle, and renderer setup.

## Verify the boundaries

Test the service without HTTP first. Then exercise the host's API wiring:
verify that OpenAPI lists the expected endpoints and that the router actually
serves them. For Docs, cover locale, canonical redirects, and missing pages.
For Assets, cover cross-tenant denial and permission checks, then verify
upload and publication state transitions separately from the UI.
