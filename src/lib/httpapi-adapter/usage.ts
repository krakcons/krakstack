import { HttpApiAdapter } from "@/lib/httpapi-adapter";
import { Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import type { HttpApi, HttpApiGroup } from "effect/http-api";

export const makeAdapterLayer = <
  Id extends string,
  Groups extends HttpApiGroup.Constraint,
>(
  api: HttpApi.HttpApi<Id, Groups>,
) =>
  HttpApiAdapter.layer({
    api,
    baseUrl: "https://example.com",
    methods: ["get"],
  }).pipe(Layer.provide(FetchHttpClient.layer));
