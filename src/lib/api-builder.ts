import { Layer } from "effect";
import { HttpApiBuilder } from "effect/http-api";

import { Api } from "@/api";
import { Docs } from "@/services/docs";
import {
  healthHandler,
  HealthService,
} from "@krak-stack/registry/service-health";

const healthLayer = HttpApiBuilder.group(Api, "health", healthHandler).pipe(
  Layer.provide(HealthService.layer),
);
const docsLayer = HttpApiBuilder.group(Api, "docs", Docs.apiHandlers);

export const apiLayer = HttpApiBuilder.layer(Api, {
  openapiPath: "/api/openapi.json",
}).pipe(Layer.provide(Layer.merge(healthLayer, docsLayer)));
