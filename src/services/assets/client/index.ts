import { Context, Layer, type Effect } from "effect";
import { HttpApiClient } from "effect/http-api";
import { AssetsApi } from "../api.group.js";

export const makeAssetsClient = (
  options?: Parameters<typeof HttpApiClient.make>[1],
) => HttpApiClient.make(AssetsApi, options);

export class AssetsClient extends Context.Service<
  AssetsClient,
  Effect.Success<ReturnType<typeof makeAssetsClient>>
>()("@krak-stack/assets/AssetsClient") {
  static readonly layer = (options?: Parameters<typeof makeAssetsClient>[0]) =>
    Layer.effect(this, makeAssetsClient(options));
}
