import * as Kubernetes from "@alchemy.run/kubernetes";
import { NodeServices } from "@effect/platform-node";
import { expect, it } from "@effect/vitest";
import * as Alchemy from "alchemy";
import { inMemoryState } from "alchemy/State";
import { Effect, Schema } from "effect";
import { Keel, KeelValuesSchema } from "./index";

const values = {
  helmProvider: { enabled: false },
  polling: { enabled: true, defaultSchedule: "@every 2m" },
  service: { enabled: false, type: "ClusterIP" },
  nodeSelector: { "kubernetes.io/hostname": "desktop-02" },
  image: { pullPolicy: "Always" },
};

it.effect("validates known Keel options and preserves other chart values", () =>
  Effect.gen(function* () {
    const decoded = yield* Schema.decodeUnknownEffect(KeelValuesSchema)(values);
    expect(decoded).toEqual(values);
    const accepts = Schema.is(KeelValuesSchema);
    expect(accepts({ polling: { enabled: "true" } })).toBe(false);
    expect(accepts({ nodeSelector: { hostname: 42 } })).toBe(false);
  }),
);

it.effect(
  "pins the chart and passes through the caller's install options",
  () =>
    Effect.gen(function* () {
      const cluster = Kubernetes.KubeConfig({ context: "test" });
      const props = { cluster, namespace: "keel", releaseName: "keel", values };
      const stack = yield* Alchemy.Stack(
        "KeelTest",
        { providers: Kubernetes.providers(), state: inMemoryState() },
        Keel("Updates", props),
      ).pipe(
        Effect.provideService(Alchemy.Stage, "test"),
        Effect.provideService(Alchemy.AlchemyContext, {
          dotAlchemy: "tmp",
          dev: false,
          adopt: false,
        }),
        Effect.provide(NodeServices.layer),
        Effect.scoped,
      );
      expect(stack.output.FQN).toBe("Updates");
      expect(stack.output.Props).toEqual({
        ...props,
        chart: "keel",
        repo: "https://keel-hq.github.io/keel",
        version: "v1.2.2",
      });
    }),
);
