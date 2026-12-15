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
  imports: { "@/lib/provider-cnpg": "@krak-stack/registry/provider-cnpg" }
---

# CloudNativePG

Use `@krak-stack/registry/provider-cnpg` in an Alchemy stack to manage
PostgreSQL on Kubernetes. The module wraps Alchemy’s Kubernetes resources
and works with your existing state backend.

<!-- service-setup -->

Alchemy and its Kubernetes provider are optional peers of the registry.
Register `Kubernetes.providers()` on your stack, or merge it with other
providers using `Layer.mergeAll`. No separate CNPG provider is required.

## Configure the target programmatically

Pass the Kubernetes connection as `cluster`, such as
`Kubernetes.KubeConfig({ context: "desktop-02" })`, and identify the CNPG
`Cluster` object with `target: { name, namespace }`. If you omit the
Postgres namespace, it defaults to `default`. Kubernetes authentication
uses the connection’s credentials, not a PostgreSQL password.

## Create a database on a shared cluster

The example reuses the same connection and Postgres target for the role and
database. The operator must already serve the `DatabaseRole`
and `Database` CRDs. Create a `kubernetes.io/basic-auth` Secret
named `planner-db-role` in `postgres-system`, with `username` set to
`life_planner` and a `password` supplied by your secret management process.

If the same stack declares the cluster with `CNPG.Cluster`, pass that resource
as `target` and its `connection` as `cluster` to preserve the deployment
dependency. `owner: role.roleName`
passes the SQL name and orders API writes; it does not wait for CNPG to
reconcile the role.

For `DatabaseRole` and `Database`, `name` is the PostgreSQL name.
`resourceName` overrides the Kubernetes object name, which defaults to a
stable name scoped to the Alchemy stack and stage. Generated Kubernetes names
do not isolate SQL names: use different SQL names or separate CNPG clusters
when stages must not share a role or database.

Set `login: true` for a login role. Both CNPG resources default to
`reclaimPolicy: "retain"`, which preserves the SQL object when the Kubernetes
object is deleted. Use `Alchemy.RemovalPolicy.protect()` to block Alchemy from
deleting or replacing the Kubernetes object itself.

## Install the operator and configure backups

| Export            | Purpose                                                                   |
| ----------------- | ------------------------------------------------------------------------- |
| `Operator`        | Install the CloudNativePG Helm chart with an explicit version.            |
| `Cluster`         | Declare a PostgreSQL cluster, including storage and plugin configuration. |
| `BarmanPlugin`    | Install the Barman Cloud Helm chart with an explicit version.             |
| `ObjectStore`     | Configure the backup destination and reference Kubernetes Secrets.        |
| `ScheduledBackup` | Schedule backups with a six-field cron expression, starting with seconds. |

Wait for the operator and its CRDs before applying custom resources. Install
cert-manager before `BarmanPlugin`, then wait for the plugin before creating
an `ObjectStore`. Set the cluster plugin’s `barmanObjectName` parameter to the
object store’s name and use `CNPG.barmanPluginName` in the cluster’s `plugins`.
`ScheduledBackup` uses Barman Cloud by default:

```ts
yield* CNPG.ScheduledBackup("daily-backup", {
  cluster,
  target,
  schedule: "0 0 7 * * *",
});
```

## Adopt the wrappers in an existing stack

Keep the stack, logical IDs, Kubernetes names and namespaces, chart values,
state backend, and removal policies unchanged. For a database or role, pin the
existing Kubernetes name with `resourceName` and keep its SQL name in `name`.
The example uses `Alchemy.localState()` for standalone use; keep your existing
shared state backend for production. The wrappers still register
`Kubernetes.Manifest` and `Kubernetes.HelmChart` resources. Review
`alchemy plan` before applying; a wrapper-only migration should not replace
resources. Consider `Alchemy.RemovalPolicy.protect()` for production clusters.
Use raw Kubernetes manifests for CRD fields these wrappers don’t cover.
