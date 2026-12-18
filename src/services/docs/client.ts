import { Context, Layer, Schema } from "effect";
import { FetchHttpClient } from "effect/http";
import { HttpApiClient } from "effect/http-api";
import { UiHttpApi } from "effect/ui";
import { DocsApi } from "./api.group";
import { DocsLocale, DocsRequest } from "./schema";

export const makeDocsClient = (
  options?: Parameters<typeof HttpApiClient.make>[1],
) => HttpApiClient.make(DocsApi, options);

class DocsApiClient extends Context.Service<
  DocsApiClient,
  HttpApiClient.ForApi<typeof DocsApi>
>()("Docs/ApiClient") {}

const docsApiClientLayer = Layer.effect(DocsApiClient, makeDocsClient()).pipe(
  Layer.provide(FetchHttpClient.layer),
);
const target = { api: DocsApi, client: DocsApiClient, group: "docs" } as const;

/** Server-rendered documents are hydrated from the query snapshot. */
export class DocsDocument extends UiHttpApi.QueryService<DocsDocument>()(
  "Docs/Document",
  {
    ...target,
    endpoint: "document",
    args: DocsRequest,
    request: (query) => ({ query }),
    staleTime: "Infinity",
  },
) {}

export class DocsSearch extends UiHttpApi.QueryService<DocsSearch>()(
  "Docs/Search",
  {
    ...target,
    endpoint: "search",
    args: Schema.Struct({ locale: DocsLocale, q: Schema.String }).annotate({
      identifier: "DocsSearchArgs",
    }),
    request: (query) => ({ query }),
    staleTime: "30 seconds",
  },
) {}

export class DocsSearchIndex extends UiHttpApi.QueryService<DocsSearchIndex>()(
  "Docs/SearchIndex",
  {
    ...target,
    endpoint: "searchIndex",
    args: Schema.Struct({ locale: DocsLocale }).annotate({
      identifier: "DocsSearchIndexArgs",
    }),
    request: (query) => ({ query }),
    staleTime: "5 minutes",
  },
) {}

export const docsBrowserDocumentLayer = DocsDocument.layer.pipe(
  Layer.provide(docsApiClientLayer),
);
export const docsSearchLayer = DocsSearch.layer.pipe(
  Layer.provide(docsApiClientLayer),
);
export const docsSearchIndexLayer = DocsSearchIndex.layer.pipe(
  Layer.provide(docsApiClientLayer),
);
