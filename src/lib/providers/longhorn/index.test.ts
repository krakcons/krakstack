import * as Kubernetes from "@alchemy.run/kubernetes";
import { NodeServices } from "@effect/platform-node";
import { expect, it } from "@effect/vitest";
import * as Alchemy from "alchemy";
import { inMemoryState } from "alchemy/State";
import { Effect, Schema } from "effect";
import * as LH from "./index";

const values = {
  persistence: { defaultClass: false, reclaimPolicy: "Retain" },
  defaultBackupStore: { pollInterval: 300 },
  longhornUI: { replicas: 1 },
} satisfies LH.LonghornValues;
const spec = {
  name: "app-config-daily",
  task: "backup",
  cron: "0 6 * * *",
  retain: 7,
  concurrency: 1,
  groups: ["app-config"],
} satisfies LH.RecurringJobSpec;

it.effect("validates Longhorn values and the upstream CRD schemas", () =>
  Effect.gen(function* () {
    expect(
      yield* Schema.decodeUnknownEffect(LH.LonghornValuesSchema)(values),
    ).toEqual(values);
    expect(
      Schema.is(LH.LonghornValuesSchema)({
        defaultBackupStore: { pollInterval: -1 },
      }),
    ).toBe(false);
    expect(Schema.is(LH.RecurringJobSpecSchema)(spec)).toBe(true);
    expect(
      Schema.is(LH.RecurringJobSpecSchema)({ ...spec, task: "invalid" }),
    ).toBe(false);
    expect(Schema.is(LH.SettingFieldsSchema)({})).toBe(false);
  }),
);

it.effect(
  "declares the pinned chart and Longhorn manifests without deploying",
  () =>
    Effect.gen(function* () {
      const cluster = Kubernetes.KubeConfig({ context: "test" });
      const namespace = "longhorn-system";
      const { output } = yield* Alchemy.Stack(
        "LonghornTest",
        { providers: Kubernetes.providers(), state: inMemoryState() },
        Effect.gen(function* () {
          const chart = yield* LH.Longhorn("Storage", {
            cluster,
            namespace,
            values,
          });
          const job = yield* LH.RecurringJob("BackupSchedule", {
            cluster: chart.connection,
            metadata: { name: spec.name, namespace },
            spec,
          });
          const setting = yield* LH.Setting("DefaultDataPath", {
            cluster,
            metadata: { name: "default-data-path", namespace },
            fields: { value: "/var/lib/longhorn" },
          });
          return { chart, job, setting };
        }),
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
      expect(output.chart.Props).toMatchObject({
        chart: "longhorn",
        repo: "https://charts.longhorn.io",
        version: "1.12.0",
        values,
      });
      expect(output.job.Props.manifest).toEqual({
        apiVersion: "longhorn.io/v1beta2",
        kind: "RecurringJob",
        metadata: { name: spec.name, namespace },
        spec,
      });
      expect(output.setting.Props.manifest).toEqual({
        apiVersion: "longhorn.io/v1beta2",
        kind: "Setting",
        metadata: { name: "default-data-path", namespace },
        value: "/var/lib/longhorn",
      });
    }),
);
