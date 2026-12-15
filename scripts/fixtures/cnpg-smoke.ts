import * as Kubernetes from "@alchemy.run/kubernetes";
import * as Alchemy from "alchemy";
import * as Output from "alchemy/Output";
import { Effect, Schema } from "effect";
import * as CNPG from "../../src/lib/providers/cnpg";

// Run via scripts/test-cnpg-smoke.sh, which creates a dedicated kubeconfig.
const SmokeEnvironment = Schema.Struct({
  CNPG_SMOKE_CONTEXT: Schema.TemplateLiteral([
    "kind-cnpg-smoke-",
    Schema.NonEmptyString,
  ]),
  KUBECONFIG: Schema.NonEmptyString,
  CNPG_SMOKE_STACK: Schema.optional(Schema.Literal("charts")),
}).annotate({ identifier: "CNPGSmokeEnvironment" });
const {
  CNPG_SMOKE_CONTEXT: context,
  KUBECONFIG: kubeconfig,
  CNPG_SMOKE_STACK: selectedStack,
} = Schema.decodeUnknownSync(SmokeEnvironment)(process.env);

const cluster = Kubernetes.KubeConfig({ context, path: kubeconfig });
const namespace = "default";
const providers = Kubernetes.providers();
const state = Alchemy.localState();

const charts = Alchemy.Stack(
  "CNPGSmokeCharts",
  { providers, state },
  Effect.gen(function* () {
    const operator = yield* CNPG.Operator("Operator", {
      cluster,
      releaseName: "cloudnative-pg",
      namespace: "cnpg-system",
      includeCrds: false,
      values: { crds: { create: false } },
    });
    yield* CNPG.BarmanPlugin("Plugin", {
      cluster: operator.connection,
      namespace: operator.namespace,
      releaseName: "plugin-barman-cloud",
      includeCrds: false,
      values: { crds: { create: false } },
    });
  }),
);

const workload = Alchemy.Stack(
  "CNPGSmokeWorkload",
  { providers, state },
  Effect.gen(function* () {
    const store = yield* CNPG.ObjectStore("Store", {
      cluster,
      metadata: { name: "store", namespace },
      spec: {
        configuration: {
          destinationPath: "s3://cnpg-smoke/",
          endpointURL: "http://seaweedfs.default.svc.cluster.local:8333",
          s3Credentials: {
            accessKeyId: { name: "backup-credentials", key: "accessKeyId" },
            secretAccessKey: {
              name: "backup-credentials",
              key: "secretAccessKey",
            },
          },
        },
      },
    });
    const postgres = yield* CNPG.Cluster("Postgres", {
      cluster: store.connection,
      metadata: { name: "postgres", namespace },
      spec: {
        storage: { size: "1Gi" },
        plugins: [
          {
            name: CNPG.barmanPluginName,
            isWALArchiver: true,
            parameters: { barmanObjectName: store.name },
          },
        ],
      },
    });
    const sqlName = "smoke_user";
    const target = { name: postgres.name };
    const role = yield* CNPG.DatabaseRole("Role", {
      cluster: postgres.connection,
      metadata: { name: "smoke-role", namespace },
      spec: { cluster: target, name: sqlName, login: true },
    });
    yield* CNPG.Database("Database", {
      cluster: postgres.connection,
      metadata: { name: "smoke-db", namespace },
      spec: {
        cluster: target,
        name: "smoke_db",
        owner: Output.map(role.name, () => sqlName),
      },
    });
    yield* CNPG.ScheduledBackup("Backup", {
      cluster: postgres.connection,
      metadata: { name: "backup", namespace },
      spec: {
        cluster: target,
        schedule: "0 0 0 * * *",
        immediate: true,
        backupOwnerReference: "self",
        method: "plugin",
        pluginConfiguration: { name: CNPG.barmanPluginName },
      },
    });
    // This cluster reads the original archive but must not write to it.
    yield* CNPG.Cluster("Restore", {
      cluster: store.connection,
      metadata: { name: "postgres-restore", namespace },
      spec: {
        storage: { size: "1Gi" },
        bootstrap: { recovery: { source: "original" } },
        externalClusters: [
          {
            name: "original",
            plugin: {
              name: CNPG.barmanPluginName,
              parameters: {
                barmanObjectName: store.name,
                serverName: postgres.name,
              },
            },
          },
        ],
      },
    });
  }),
);

export default selectedStack === "charts" ? charts : workload;
