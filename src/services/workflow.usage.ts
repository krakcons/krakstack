import { PgClient } from "@effect/sql-pg";
import { Config, Layer } from "effect";
import { SingleRunner } from "effect/cluster";
import { Digest } from "effect/crypto";
import { workflowEngineLayer } from "@/services/workflow";

export const engineLayer = workflowEngineLayer.pipe(
  Layer.provide(SingleRunner.layer({ runnerStorage: "memory" })),
  Layer.provide(PgClient.layerConfig({ url: Config.Redacted("DATABASE_URL") })),
  Layer.provide(Digest.layerWebCrypto),
);
