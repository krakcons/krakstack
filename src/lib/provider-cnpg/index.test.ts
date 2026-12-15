import * as Kubernetes from "@alchemy.run/kubernetes";
import { NodeServices } from "@effect/platform-node";
import { describe, expect, it } from "@effect/vitest";
import * as Alchemy from "alchemy";
import * as Output from "alchemy/Output";
import { inMemoryState } from "alchemy/State";
import { Effect } from "effect";
import * as CNPG from "./index";

const cluster = Kubernetes.KubeConfig({ context: "test" });

// Evaluate declarations only. No Kubernetes API calls are made.
const declare = <A>(
  program: Effect.Effect<A, never, Kubernetes.Providers | Alchemy.Stack>,
  stage = "test",
) =>
  Alchemy.Stack(
    "CNPGTest",
    { providers: Kubernetes.providers(), state: inMemoryState() },
    program,
  ).pipe(
    Effect.provideService(Alchemy.Stage, stage),
    Effect.provideService(Alchemy.AlchemyContext, {
      dotAlchemy: "tmp",
      dev: false,
      adopt: false,
    }),
    Effect.provide(NodeServices.layer),
    Effect.scoped,
    Effect.map((stack) => stack.output),
  );

describe("CloudNativePG provider", () => {
  it.effect(
    "maps an explicit Kubernetes connection and Postgres target independently",
    () =>
      Effect.gen(function* () {
        const alternateCluster = Kubernetes.KubeConfig({
          context: "alternate",
        });
        const target = { name: "shared", namespace: "postgres-system" };
        const { role, database, backup } = yield* declare(
          Effect.gen(function* () {
            const role = yield* CNPG.DatabaseRole("app-role", {
              cluster,
              target,
              name: "app_user",
              login: true,
            });
            const database = yield* CNPG.Database("app-db", {
              cluster,
              target,
              name: "app",
              owner: role.roleName,
              labels: { app: "planner" },
              annotations: { "example.com/owner": "planner" },
            });
            const backup = yield* CNPG.ScheduledBackup("app-backup", {
              cluster: alternateCluster,
              target: {
                name: "secondary",
                namespace: "alternate",
              },
              schedule: "0 0 7 * * *",
            });
            return { role, database, backup };
          }),
        );
        for (const resource of [role, database]) {
          expect(resource.Props).toMatchObject({
            cluster,
            manifest: {
              metadata: { namespace: "postgres-system" },
              spec: { cluster: { name: "shared" } },
            },
          });
        }
        expect(database.Props.manifest.metadata).toMatchObject({
          labels: { app: "planner" },
          annotations: { "example.com/owner": "planner" },
        });
        expect(backup.Props).toMatchObject({
          cluster: alternateCluster,
          manifest: {
            metadata: { namespace: "alternate" },
            spec: { cluster: { name: "secondary" } },
          },
        });
      }),
  );

  it.effect("generates stable DNS names scoped to the stack stage", () =>
    Effect.gen(function* () {
      const program = CNPG.Database("!Long.Name/".repeat(8), {
        cluster,
        target: { name: "shared" },
        name: "app_test",
        owner: "app_user",
      });
      const first = yield* declare(program, "preview/a");
      const again = yield* declare(program, "preview/a");
      const second = yield* declare(program, "preview-a");
      const name = first.Props.manifest.metadata?.name;
      expect(name).toMatch(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/);
      expect(again.Props.manifest.metadata?.name).toBe(name);
      expect(second.Props.manifest.metadata?.name).not.toBe(name);
      expect(first.Props.manifest).toMatchObject({
        metadata: { namespace: "default" },
        spec: { name: "app_test", owner: "app_user" },
      });
      expect(first.Props.manifest.spec).not.toHaveProperty(
        "databaseReclaimPolicy",
      );
    }),
  );

  it.effect(
    "keeps the native chart identity and passes chart options through",
    () =>
      Effect.gen(function* () {
        const { operator, plugin, connection } = yield* declare(
          Effect.gen(function* () {
            const operator = yield* CNPG.Operator("Operator", {
              cluster,
              version: "0.29.0",
              namespace: "operators",
              values: { replicaCount: 2 },
            });
            const connection = operator.connection;
            const plugin = yield* CNPG.BarmanPlugin("Plugin", {
              cluster: connection,
              version: "0.8.0",
              namespace: "operators",
            });
            return { operator, plugin, connection };
          }),
        );
        expect(operator.Type).toBe("Kubernetes.HelmChart");
        expect(operator.FQN).toBe("Operator");
        expect(operator.Props).toEqual({
          cluster,
          chart: "cloudnative-pg",
          repo: "https://cloudnative-pg.github.io/charts",
          releaseName: "cloudnative-pg",
          namespace: "operators",
          createNamespace: true,
          version: "0.29.0",
          values: { replicaCount: 2 },
        });
        expect(plugin.Props).toMatchObject({
          chart: "plugin-barman-cloud",
          releaseName: "plugin-barman-cloud",
          namespace: "operators",
          version: "0.8.0",
        });
        expect(plugin.Props.cluster).toBe(connection);
        expect(plugin.Props).not.toHaveProperty("createNamespace");
      }),
  );

  it.effect(
    "preserves CNPG manifest identity, output references, and removal policy",
    () =>
      Effect.gen(function* () {
        const result = yield* declare(
          Effect.gen(function* () {
            const store = yield* CNPG.ObjectStore("Store", {
              cluster,
              namespace: "postgres-system",
              destinationPath: "s3://backups/postgres",
            });
            const postgres = yield* CNPG.Cluster("Postgres", {
              cluster: store.connection,
              name: "postgres-prod",
              namespace: "postgres-system",
              storage: { size: "20Gi" },
            }).pipe(Alchemy.RemovalPolicy.retain());
            const role = yield* CNPG.DatabaseRole("DatabaseRole", {
              cluster: postgres.connection,
              target: postgres,
              name: "app_user",
              resourceName: "app",
              login: true,
              passwordSecret: "app-role-secret",
              reclaimPolicy: "retain",
            });
            const db = yield* CNPG.Database("Database", {
              cluster: postgres.connection,
              target: postgres,
              name: "app",
              resourceName: "app",
              owner: role.roleName,
            });
            const scheduled = yield* CNPG.ScheduledBackup("daily-backup", {
              cluster: postgres.connection,
              target: postgres,
              schedule: "0 0 7 * * *",
            });
            return { store, postgres, role, db, scheduled };
          }),
        );
        for (const [resource, kind, apiVersion] of [
          [result.store, "ObjectStore", "barmancloud.cnpg.io/v1"],
          [result.postgres, "Cluster", "postgresql.cnpg.io/v1"],
          [result.role, "DatabaseRole", "postgresql.cnpg.io/v1"],
          [result.db, "Database", "postgresql.cnpg.io/v1"],
          [result.scheduled, "ScheduledBackup", "postgresql.cnpg.io/v1"],
        ] as const) {
          expect(resource.Type).toBe("Kubernetes.Manifest");
          expect(resource.Props.manifest).toMatchObject({ kind, apiVersion });
        }
        expect(result.postgres.RemovalPolicy).toBe("retain");
        expect(result.db.FQN).toBe("Database");
        const upstream = {
          Postgres: {
            name: "postgres-prod",
            namespace: "postgres-system",
            connection: cluster,
          },
          DatabaseRole: { name: "app" },
        };
        const resolve = <A>(props: A) =>
          Output.evaluate(props, upstream).pipe(
            Effect.provide(inMemoryState()),
          );
        expect(yield* resolve(result.role.Props.manifest)).toMatchObject({
          spec: {
            name: "app_user",
            passwordSecret: { name: "app-role-secret" },
            databaseRoleReclaimPolicy: "retain",
          },
        });
        expect(yield* resolve(result.db.Props)).toMatchObject({
          cluster,
          manifest: {
            metadata: { name: "app", namespace: "postgres-system" },
            spec: {
              cluster: { name: "postgres-prod" },
              name: "app",
              owner: "app_user",
            },
          },
        });
        expect(yield* resolve(result.scheduled.Props.manifest)).toMatchObject({
          metadata: { name: "daily-backup", namespace: "postgres-system" },
          spec: {
            method: "plugin",
            pluginConfiguration: { name: CNPG.barmanPluginName },
          },
        });
      }),
  );
});
