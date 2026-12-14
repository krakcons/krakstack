import { Events } from "@krak-stack/registry/events";
import type { Otlp } from "@krak-stack/registry/opentelemetry";
import { Effect, Layer } from "effect";
import type { SqlClient } from "effect/sql";
import type { WorkflowEngine } from "effect/workflow";

const completionSubscriber = Events.subscribe({
  name: "completion-handler-v1",
  events: ["learner.completed"],
  handle: (event) =>
    Effect.logInfo("learner.completed", {
      eventId: event.eventId,
      learnerId: event.properties?.learnerId,
    }),
});

export const makeApplicationEvents = <E1, E2, E3, R1, R2, R3>({
  workflowEngineLayer,
  telemetryLayer,
  databaseLayer,
}: {
  workflowEngineLayer: Layer.Layer<WorkflowEngine.WorkflowEngine, E1, R1>;
  telemetryLayer: Layer.Layer<Layer.Success<typeof Otlp.layer>, E2, R2>;
  databaseLayer: Layer.Layer<SqlClient.SqlClient, E3, R3>;
}) =>
  completionSubscriber.pipe(
    Layer.provideMerge(Events.layer),
    Layer.provide(workflowEngineLayer),
    Layer.provide(telemetryLayer),
    Layer.provide(databaseLayer),
  );
