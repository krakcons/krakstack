import { HttpApi, OpenApi } from "effect/http-api";

import { HealthApiGroup } from "@krak-stack/registry/service-health";
import { DocsApiGroup } from "@/services/docs/api.group";

export const KrakStackSiteApi = HttpApi.make("KrakStackSiteApi")
  .annotateMerge(
    OpenApi.annotations({
      title: "KrakStack Site API",
      version: "1.0.0",
      description: "API for the KrakStack website",
    }),
  )
  .add(HealthApiGroup)
  .add(DocsApiGroup)
  .prefix("/api");
