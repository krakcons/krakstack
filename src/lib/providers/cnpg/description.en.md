---
title: CloudNativePG
description: Manage CloudNativePG clusters, application databases, and Barman Cloud backups with Alchemy.
section: providers
order: 180
type: how-to
slug: provider-cnpg
locale: en
install:
  packages:
    [
      "@krak-stack/registry",
      "alchemy@2.0.0-beta.88",
      "@alchemy.run/kubernetes@2.0.0-beta.88",
      "effect@^4.2.0",
    ]
  registryItem: provider-cnpg
  imports: { "@/lib/providers/cnpg": "@krak-stack/registry/providers/cnpg" }
---

# CloudNativePG

Use `@krak-stack/registry/providers/cnpg` in an Alchemy stack to manage
PostgreSQL on Kubernetes. The module wraps Alchemy’s Kubernetes resources
and works with your existing state backend.

<!-- service-setup -->

Alchemy and its Kubernetes provider are optional peers of the registry.
Register `Kubernetes.providers()` on your stack, or merge it with other
providers using `Layer.mergeAll`. No separate CNPG provider is required.

## Configure the target programmatically

Pass the Kubernetes connection as `cluster`, such as
`Kubernetes.KubeConfig({ context: "desktop-02" })`, and identify the CNPG
`Cluster` object with `spec.cluster.name` on resources that target it.
Set the cluster’s namespace in `metadata.namespace` on those resources.
Kubernetes authentication
uses the connection’s credentials, not a PostgreSQL password.

## Create a database on a shared cluster

The example reuses the same connection and Postgres target for the role and
database. Standalone `DatabaseRole` requires **CloudNativePG 1.30 or later**.
The operator must already serve the `DatabaseRole` and `Database` CRDs.
Create a `kubernetes.io/basic-auth` Secret
named `planner-db-role` in `postgres-system`, with `username` set to
`life_planner` and a `password` supplied by your secret management process.
Label it `cnpg.io/reload: "true"` for prompt password rotation.

If the same stack declares the cluster with `CNPG.Cluster`, use its `name` in
`spec.cluster.name` and its `connection` as `cluster` to preserve the
deployment dependency. `Output.map(role.name, () => sqlName)` orders API
writes while passing the SQL name; it does not wait for CNPG to reconcile
the role.

Set `metadata.name` to the Kubernetes name and `spec.name` to the SQL name.
Use different SQL names or separate CNPG clusters for stages that must not
share a role or database. CNPG defaults `databaseRoleReclaimPolicy` and
`databaseReclaimPolicy` to `retain`; `Alchemy.RemovalPolicy.protect()` instead
protects the Kubernetes object itself.

## Install the operator and configure backups

| Export            | Purpose                                                                   |
| ----------------- | ------------------------------------------------------------------------- |
| `Operator`        | Install the CloudNativePG Helm chart at the generated version (`0.29.0`). |
| `Cluster`         | Declare a PostgreSQL cluster, including storage and plugin configuration. |
| `BarmanPlugin`    | Install the Barman Cloud Helm chart at the generated version (`0.8.0`).   |
| `ObjectStore`     | Configure the backup destination and reference Kubernetes Secrets.        |
| `ScheduledBackup` | Schedule backups with a six-field cron expression, starting with seconds. |

The generated catalog covers all five [upstream charts](https://cloudnative-pg.github.io/charts/).
It also exports `ClusterChart` (`0.9.0`), `Sandbox` (`0.6.1`), and `Pgbench`
(`0.1.0`). `ClusterChart` requires the operator; use it **instead of** `Cluster`
for a given PostgreSQL cluster. `Sandbox` bundles an operator and monitoring
dependencies, so run it on a disposable Kubernetes cluster.

The pinned operator and Barman charts supply the canonical CRDs. Their
generated API includes `Backup`, `Cluster`, `ClusterImageCatalog`, `Database`,
`DatabaseRole`, `ImageCatalog`, `ObjectStore`, `Pooler`, `Publication`,
`ScheduledBackup` and `Subscription`. `FailoverQuorum({ cluster, name, namespace })`
looks up an operator-managed resource; it has no writable spec.

See the [generated API reference](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/cnpg/reference.generated.md)
for fields and defaults in the pinned versions.

Use the generated Effect schemas to validate concrete input from YAML or JSON,
not unresolved Alchemy outputs. For CRD specs, reject unknown fields so typos
aren’t silently dropped:

```ts
import * as CNPG from "@krak-stack/registry/providers/cnpg";
import { Schema } from "effect";

const decodeClusterSpec = Schema.decodeUnknownEffect(CNPG.ClusterSpecSchema, {
  onExcessProperty: "error",
});
```

Spec schemas accept omitted Kubernetes-defaulted fields but don’t fill them in.
Helm still validates merged chart values, and Kubernetes still enforces
admission and CEL rules.

`Kubernetes.HelmChart` requires the `helm` CLI and applies rendered objects;
it does not create a Helm release or run Helm hooks. By default, the charts
manage their CRDs. Set `createNamespace: true` only if the chart should also
manage its namespace. The chart constructors pin their versions; use
`Kubernetes.HelmChart` directly for an unsupported chart version.
Destroying a chart that owns a CRD deletes custom resources of that kind
**across all namespaces**, including those managed by other stacks.
Protecting an individual `CNPG.Cluster` in Alchemy does not prevent this.

For **new installs on shared clusters**, manage the CRDs and namespace
separately. Set `includeCrds: false` and `values: { crds: { create: false } }`
on both charts and leave `createNamespace` off. Update the external CRDs
alongside chart upgrades. **Do not disable CRD rendering on an existing chart
that still tracks its CRDs:** Alchemy prunes objects removed from the render.
Plan the ownership transfer first.

Wait for the operator deployment, webhook and CRDs before applying custom
resources. Install cert-manager before `BarmanPlugin`, install the plugin in
the operator’s namespace, and wait for it to be ready before creating an
`ObjectStore`. A chart’s `connection` output orders API writes, not readiness.

### Back up a PostgreSQL cluster to S3

This stack creates an AWS S3 bucket and a PostgreSQL cluster, continuously
archives write-ahead logs (WAL) to S3, and schedules daily base backups.
In addition to the packages above, install `bun add @alchemy.run/aws@2.0.0-beta.88`
and configure AWS credentials for Alchemy.

Install the operator, cert-manager and the Barman Cloud plugin as described
above, and wait for them to be ready before deploying the PostgreSQL resources.

Pass the S3 settings to `CNPG.ObjectStore`, not to `BarmanPlugin` Helm values.
Set `destinationPath` and `s3Credentials` under `spec.configuration` and
`retentionPolicy` directly under `spec`. The `{ name, key }` pairs select
entries in a Secret in the same namespace; the key names are not fixed by
Barman.
The input types cover the writable fields in the
[ObjectStore CRD shipped with chart 0.8.0](https://github.com/cloudnative-pg/charts/blob/plugin-barman-cloud-v0.8.0/charts/plugin-barman-cloud/templates/crds/crds.yaml)
(Barman Cloud v0.15.0). The CRD forbids `configuration.serverName`; use
`serverName` in the cluster’s plugin parameters instead.

```ts
import * as AWS from "@alchemy.run/aws";
import * as Kubernetes from "@alchemy.run/kubernetes";
import * as CNPG from "@krak-stack/registry/providers/cnpg";
import * as Alchemy from "alchemy";
import * as Output from "alchemy/Output";
import { Effect, Layer } from "effect";

export default Alchemy.Stack(
  "PlannerPostgres",
  {
    providers: Layer.mergeAll(AWS.providers(), Kubernetes.providers()),
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    const cluster = Kubernetes.KubeConfig({ context: "desktop-02" });
    const namespace = "postgres-system";
    const secret = "cnpg-backup-s3";
    const files = yield* AWS.S3.Bucket("Files").pipe(
      Alchemy.RemovalPolicy.retain(),
    );

    const store = yield* CNPG.ObjectStore("BackupStore", {
      cluster,
      metadata: { name: "backupstore", namespace },
      spec: {
        retentionPolicy: "30d",
        configuration: {
          destinationPath: Output.interpolate`s3://${files.bucketName}/planner-prod/`,
          s3Credentials: {
            accessKeyId: { name: secret, key: "AWS_ACCESS_KEY_ID" },
            secretAccessKey: { name: secret, key: "AWS_SECRET_ACCESS_KEY" },
            region: { name: secret, key: "AWS_DEFAULT_REGION" },
          },
        },
      },
    });

    const postgres = yield* CNPG.Cluster("Postgres", {
      cluster: store.connection,
      metadata: { name: "planner-prod", namespace },
      spec: {
        storage: { size: "20Gi" },
        plugins: [
          {
            name: CNPG.barmanPluginName,
            isWALArchiver: true,
            parameters: { barmanObjectName: store.name },
          },
        ],
      },
    });

    return yield* CNPG.ScheduledBackup("daily-backup", {
      cluster: postgres.connection,
      metadata: { name: "daily-backup", namespace },
      spec: {
        cluster: { name: postgres.name },
        schedule: "0 0 7 * * *",
        immediate: true,
        method: "plugin",
        pluginConfiguration: { name: CNPG.barmanPluginName },
      },
    });
  }),
);
```

1. Set your kubeconfig context and run `alchemy deploy --include Files` to
   create the bucket first. Alchemy derives the destination from the bucket’s
   deployed name. This orders deployment but does not grant Barman S3 access.
2. Grant Barman’s credentials permission to list the `planner-prod/` prefix
   and read, write and delete its objects in that bucket. Create the
   `postgres-system` namespace if needed, then create an opaque Secret named
   `cnpg-backup-s3` there with `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` and
   `AWS_DEFAULT_REGION` set to the bucket’s region. Keep credentials out of
   the stack source.
3. Run `alchemy deploy`. Check for phase `completed` with
   `kubectl --context desktop-02 -n postgres-system get backups`, replacing
   `desktop-02` with your context. The schedule runs daily at 07:00;
   `immediate: true` requests a backup without waiting for the schedule.
   Test a restore before relying on the backups.

For an existing bucket, supply its `s3://bucket/prefix/` URI directly. For an
S3-compatible service such as MinIO, also set `endpointURL` to the service’s
HTTPS endpoint reachable from the PostgreSQL pods and use that service’s
credentials and region.

## Migrate to the generated constructors

Keep existing Alchemy IDs, state, removal policies, and Kubernetes names and
namespaces. Put the current Kubernetes name (including any previously generated
name) in `metadata.name`. Move resource fields into `spec`, using the CRD field
names. For charts, explicitly carry over the release name, namespace,
`createNamespace`, `includeCrds`, and values. For a Barman schedule, set
`method: "plugin"` and `pluginConfiguration`; they are no longer inferred.
Review `alchemy plan` before applying. A change in call shape alone should
not replace a resource.

Creating a **new** `DatabaseRole` for an existing SQL role is not a wrapper-only
migration. [CNPG adopts the role](https://cloudnative-pg.io/docs/1.30/declarative_role_management/#removing-a-role)
and applies defaults to omitted attributes, including revoking memberships
not listed in `inRoles` and resetting password expiry. Review the existing
role first and use a raw manifest if you need to preserve attributes this
wrapper does not expose.
