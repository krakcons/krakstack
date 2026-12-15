import { AssetsApi } from "@krak-stack/registry/assets/api";
import { Effect, Layer } from "effect";
import { HttpRouter, HttpServer, HttpServerResponse } from "effect/http";
import { HttpApiScalar, OpenApi } from "effect/http-api";

const api = AssetsApi.annotate(OpenApi.Title, "KrakStack Assets API");
const spec = HttpServerResponse.jsonUnsafe(OpenApi.fromApi(api));

export const assetsReferenceLayer = Layer.merge(
  HttpApiScalar.layer(api, {
    path: "/api/assets/docs",
    scalar: { hideTestRequestButton: true, agent: { disabled: true } },
  }),
  HttpRouter.add("GET", "/api/assets/openapi.json", Effect.succeed(spec)),
).pipe(Layer.provide(HttpServer.layerServices));

const web = HttpRouter.toWebHandler(assetsReferenceLayer);
export const handler = web.handler;
if (import.meta.hot) import.meta.hot.dispose(web.dispose);
