import { HealthService } from "@krak-stack/registry/service-health";
import { Effect } from "effect";

export const readiness = HealthService.use((health) => health.ready()).pipe(
  Effect.provide(HealthService.layer),
);
