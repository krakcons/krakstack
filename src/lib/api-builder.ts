import { Layer } from "effect";
import { HttpApiBuilder } from "effect/http-api";

import { KrakStackSiteApi } from "@/api";
import { Docs } from "@/services/docs";
import {
  healthHandler,
  HealthService,
} from "@krak-stack/registry/service-health";

const healthLayer = HttpApiBuilder.group(
  KrakStackSiteApi,
  "health",
  healthHandler,
).pipe(Layer.provide(HealthService.layer));
const docsLayer = HttpApiBuilder.group(
  KrakStackSiteApi,
  "docs",
  Docs.apiHandlers,
);

export const apiLayer = HttpApiBuilder.layer(KrakStackSiteApi, {
  openapiPath: "/api/openapi.json",
}).pipe(Layer.provide(Layer.merge(healthLayer, docsLayer)));
