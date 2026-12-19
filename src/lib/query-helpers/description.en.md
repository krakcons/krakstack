# Query Helpers

Use `ListQuery` for table state, router validation, and Effect HttpApi query parameters. Sorting stays structured in application code and JSON; Effect HttpApi automatically derives its compact HTTP representation. `PaginatedResponse(Item)` wraps results in `{ data, meta }` and preserves the item schema's codecs and service requirements.

`ListQuery` composes `FilterSchema` from `@krak-stack/registry/filter-button/schema`, `PaginationSchema` from `@krak-stack/registry/pagination/schema`, and the `sort` field from `ViewSchema` in `@krak-stack/registry/view-button/schema`. Layout, grouping, and column visibility are view settings and stay out of list requests. The schema entry points can be imported without either UI renderer.

<!-- service-setup -->

## Query Input

- `page`: zero-based index, default `0`.
- `pageSize`: between `1` and `100`, default `100`.
- `globalFilter`: optional search text.
- `filters`: optional typed field filters. `FilterSchema` contains both filter fields without pagination or sorting.
- `sort`: optional ordered array of `{ id, direction: "asc" | "desc" }`.

```ts
const query = {
  page: 0,
  pageSize: 20,
  sort: [{ id: "publicName", direction: "asc" }],
} satisfies ListQueryType;
```

## HTTP Encoding

Pass `ListQuery` directly to `HttpApiEndpoint`. Default pagination values are omitted during encoding: `page=0` and `pageSize=100` are not sent. Each non-default value is retained independently, and decoding restores omitted defaults. This also applies to base and JSON encoding. Its StringTree codec encodes ascending fields as `field`, descending fields as `-field`, and multiple fields as `field,-otherField`. An empty array encodes as an empty string and decodes back to `[]`; omitted sorting stays omitted. Invalid compact strings fail schema validation.

`Schema.encodeSync(ListQuery)` and `Schema.toCodecJson(ListQuery)` preserve arrays. Use `ListQueryStandard` as TanStack Router's `validateSearch` for structured search state. `ListQueryEncoded` describes the base schema representation, not the HTTP StringTree representation.

## Router Defaults and Clean URLs

`ListQueryStandard` supplies `page: 0` and `pageSize: 100` during validation, so `Route.useSearch()` provides complete pagination state without another decode in the component. Validation restores defaults for application code; search middleware omits redundant defaults from URLs. Do not make validated pagination optional just to shorten URLs.

Configure TanStack Router's `stripSearchParams` once in `src/routes/__root.tsx`:

```tsx
import { createRootRoute, stripSearchParams } from "@tanstack/react-router";

export const Route = createRootRoute({
  search: {
    middlewares: [
      stripSearchParams<{ page?: number; pageSize?: number }>({
        page: 0,
        pageSize: 100,
      }),
    ],
  },
  // Preserve the application's existing shell, head, and route options.
});
```

Each child route still opts into pagination validation:

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { ListQueryStandard } from "@krak-stack/registry/query";

export const Route = createFileRoute("/admin/items")({
  validateSearch: ListQueryStandard,
  // Keep the application's component and other route options.
});
```

For registry-file installations, import `ListQueryStandard` from `@/lib/query` instead. Components can pass `Route.useSearch()` directly to controlled table state.

| URL search     | Validated pagination         |
| -------------- | ---------------------------- |
| Empty          | `{ page: 0, pageSize: 100 }` |
| `?page=2`      | `{ page: 2, pageSize: 100 }` |
| `?pageSize=50` | `{ page: 0, pageSize: 50 }`  |

Root middleware applies to descendant routes, but does not add pagination to every route's validated schema. Keep existing middleware such as `retainSearchParams` in the same array. If the root already validates search, include `typeof RootSearchSchema.Type` in the middleware generic using an intersection with the optional pagination fields.

Use root-wide stripping only when those keys share the same defaults throughout the subtree. If a route has a different default page size, configure stripping on a narrower common layout: removing an explicit non-default value would change that route's meaning. Stripping happens when the router builds URLs; do not rely on it alone to immediately rewrite every manually entered URL. It handles top-level keys, not fields inside nested query objects.

HTTP/base encoding with `Schema.encodeSync(ListQuery)` also omits defaults, but that is separate from Router search middleware.

## Explicit Sort Codecs

For standalone compact strings, use the exported Effect codecs:

```ts
import { Schema } from "effect";
import { SortParamFromString, SortParamsFromString } from "@/lib/query";

Schema.encodeSync(SortParamFromString)({ id: "name", direction: "desc" });
// "-name"
Schema.decodeUnknownSync(SortParamsFromString)("name,-createdAt");
// [{ id: "name", direction: "asc" }, { id: "createdAt", direction: "desc" }]
```

The older `encodeSortParam` / `decodeSortParam` functions and `field:direction` format are no longer supported.

## API Usage

```ts
import { HttpApiEndpoint } from "effect/http-api";
import { ListQuery, PaginatedResponse } from "@/lib/query";
import { Record } from "@/services/record/schema";

HttpApiEndpoint.get("listRecords", "/records", {
  query: ListQuery,
  success: PaginatedResponse(Record),
});
```

Generated clients accept structured sorting; handlers receive the same structured sorting after HTTP decoding. No per-service sort override is needed. Return `{ data: rows, meta: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) } }`.

## Included Exports

`ListQuery`, `ListQueryStandard`, `ListQueryType`, `ListQueryEncoded`, `FilterSchema`, `SortDirection`, `SortState`, `SortParam`, `SortParams`, `SortParamFromString`, `SortParamsFromString`, `PaginationMeta`, `PaginationMetaType`, and `PaginatedResponse`. The old `Query` names remain available as deprecated aliases.
