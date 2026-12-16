import { Effect, Schema } from "effect";
import { FetchHttpClient } from "effect/http";
import { HttpApiClient } from "effect/http-api";
import { Query } from "effect/ui";
import { DocsApi } from "./api.group";
import {
  DocsDocumentSchema,
  DocsLink,
  DocsLocale,
  DocsRequest,
  DocsSearchIndexSchema,
} from "./schema";

export const makeDocsClient = (
  options?: Parameters<typeof HttpApiClient.make>[1],
) => HttpApiClient.make(DocsApi, options);

export class DocsSearch extends Query.Service<DocsSearch>()("Docs/Search", {
  args: Schema.Struct({ locale: DocsLocale, q: Schema.String }),
  success: Schema.Array(DocsLink),
  error: Schema.Literal("unavailable"),
  staleTime: "30 seconds",
}) {}

/** Server-rendered documents are hydrated from the query snapshot. */
export class DocsDocument extends Query.Service<DocsDocument>()(
  "Docs/Document",
  {
    args: DocsRequest,
    success: DocsDocumentSchema,
    error: Schema.Literal("unavailable"),
    staleTime: "Infinity",
  },
) {}

export const docsBrowserDocumentLayer = DocsDocument.toLayer((query) =>
  Effect.gen(function* () {
    if (typeof window === "undefined")
      return yield* Effect.fail("unavailable" as const);
    const client = yield* makeDocsClient({ baseUrl: window.location.origin });
    return yield* client.docs.document({ query });
  }).pipe(
    Effect.provide(FetchHttpClient.layer),
    Effect.mapError(() => "unavailable" as const),
  ),
);

export const docsSearchLayer = DocsSearch.toLayer(({ locale, q }) =>
  Effect.gen(function* () {
    const client = yield* makeDocsClient({ baseUrl: window.location.origin });
    return yield* client.docs.search({ query: { locale, q } });
  }).pipe(
    Effect.provide(FetchHttpClient.layer),
    Effect.mapError(() => "unavailable" as const),
  ),
);

export class DocsSearchIndex extends Query.Service<DocsSearchIndex>()(
  "Docs/SearchIndex",
  {
    args: Schema.Struct({ locale: DocsLocale }),
    success: DocsSearchIndexSchema,
    error: Schema.Literal("unavailable"),
    staleTime: "5 minutes",
  },
) {}

export const docsSearchIndexLayer = DocsSearchIndex.toLayer((query) =>
  Effect.gen(function* () {
    if (typeof window === "undefined")
      return yield* Effect.fail("unavailable" as const);
    const client = yield* makeDocsClient({ baseUrl: window.location.origin });
    return yield* client.docs.searchIndex({ query });
  }).pipe(
    Effect.provide(FetchHttpClient.layer),
    Effect.mapError(() => "unavailable" as const),
  ),
);
