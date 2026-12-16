import { Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { HttpApiClient } from "effect/http-api";
import { AtomHttpApi } from "effect/reactivity";

import { ExampleApi } from "./api";

export class ExampleApiClient extends AtomHttpApi.Service<ExampleApiClient>()(
  "ExampleApiClient",
  {
    api: ExampleApi,
    httpClient: FetchHttpClient.layer,
  },
) {
  static readonly layer = (baseUrl?: string) =>
    Layer.effect(
      ExampleApiClient,
      HttpApiClient.make(ExampleApi, { baseUrl }),
    ).pipe(Layer.provide(FetchHttpClient.layer));
}
