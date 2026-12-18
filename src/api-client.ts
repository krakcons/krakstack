import { Context, Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { HttpApiClient } from "effect/http-api";
import { KrakStackSiteApi } from "./api";

export class KrakStackSiteApiClient extends Context.Service<
  KrakStackSiteApiClient,
  HttpApiClient.ForApi<typeof KrakStackSiteApi>
>()("KrakStackSite/ApiClient") {
  static readonly layer = (
    options?: Parameters<typeof HttpApiClient.make>[1],
  ) =>
    Layer.effect(this, HttpApiClient.make(KrakStackSiteApi, options)).pipe(
      Layer.provide(FetchHttpClient.layer),
    );
}
