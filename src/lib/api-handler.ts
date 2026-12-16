import { Config, Effect, Layer, Option } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { HttpApiOtlp } from "@krak-stack/registry/opentelemetry/api";
import { Otlp } from "@krak-stack/registry/opentelemetry";
import { Events } from "@krak-stack/registry/events";
import { BrowserCrypto } from "@effect/platform-browser";
import { HttpApiScalar } from "effect/http-api";
import { HealthService } from "@krak-stack/registry/service-health";

import { KrakStackSiteApi } from "@/api";
import { apiLayer } from "@/lib/api-builder";
import { runDocs } from "@/lib/site-runtime.server";
import { Docs } from "@/services/docs";

const docsLayer = HttpApiScalar.layer(KrakStackSiteApi, { path: "/api/docs" });
const telemetryLayer = Layer.unwrap(
  Config.all({
    endpoint: Config.option(Config.URL("OTEL_EXPORTER_OTLP_ENDPOINT")),
    secret: Config.option(Config.Redacted("APP_SECRET")),
    origin: Config.option(Config.URL("VITE_SITE_URL")),
  }).pipe(
    Effect.map(({ endpoint, secret, origin }) =>
      Option.isSome(endpoint) && Option.isSome(secret) && Option.isSome(origin)
        ? HttpApiOtlp.layer.pipe(
            Layer.provide(Events.ingestionLayer),
            Layer.provideMerge(
              Events.layerWith({
                geolocation: "cloudflare",
                requireConsent: false,
                secret: secret.value,
                origin: origin.value.origin,
              }).pipe(
                Layer.provide(BrowserCrypto.layer),
                Layer.provideMerge(Otlp.layer),
              ),
            ),
          )
        : Layer.merge(Otlp.layer, HttpServer.layerServices),
    ),
  ),
);
export const appLayer = Layer.merge(apiLayer, docsLayer).pipe(
  Layer.provideMerge(HealthService.layer),
  Layer.provideMerge(telemetryLayer),
);

const webHandler = HttpRouter.toWebHandler(
  appLayer.pipe(
    Layer.provide(
      Layer.effect(
        Docs,
        Effect.promise(() => runDocs(Docs)),
      ),
    ),
  ),
);

export const handler = webHandler.handler;
export const dispose = webHandler.dispose;
