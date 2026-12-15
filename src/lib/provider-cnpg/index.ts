import * as Kubernetes from "@alchemy.run/kubernetes";
import { Stack, type Input, type InputProps } from "alchemy";
import { CurrentChain } from "alchemy/Namespace";
import * as Output from "alchemy/Output";
import { Effect } from "effect";
import { Digest } from "effect/crypto";

const chartRepository = "https://cloudnative-pg.github.io/charts";
const postgresApi = "postgresql.cnpg.io/v1";
const barmanApi = "barmancloud.cnpg.io/v1";

export const barmanPluginName = "barman-cloud.cloudnative-pg.io";

type ChartProps = InputProps<
  Omit<Kubernetes.HelmChartProps, "chart" | "repo" | "version"> & {
    version: string;
  }
>;

export type OperatorProps = ChartProps;
export type BarmanPluginProps = Omit<ChartProps, "createNamespace">;

/** Install the operator and its CRDs using an explicitly pinned chart. */
export const Operator = (id: string, props: OperatorProps) =>
  Kubernetes.HelmChart(id, {
    releaseName: "cloudnative-pg",
    namespace: "cnpg-system",
    createNamespace: true,
    ...props,
    chart: "cloudnative-pg",
    repo: chartRepository,
  });

/** Install the plugin into the operator namespace. Requires cert-manager. */
export const BarmanPlugin = (id: string, props: BarmanPluginProps) =>
  Kubernetes.HelmChart(id, {
    releaseName: "plugin-barman-cloud",
    namespace: "cnpg-system",
    ...props,
    chart: "plugin-barman-cloud",
    repo: chartRepository,
  });

type ClusterTarget = Pick<InputProps<Kubernetes.ManifestProps>, "cluster">;
type ManifestMetadata = NonNullable<Kubernetes.KubernetesManifest["metadata"]>;
type MetadataProps = InputProps<
  Pick<ManifestMetadata, "labels" | "annotations">
>;

interface ObjectProps extends MetadataProps {
  /** Kubernetes object name. Defaults to the lowercased logical ID. */
  name?: Input<string>;
}

interface WorkloadProps extends ObjectProps, ClusterTarget {
  namespace?: Input<ManifestMetadata["namespace"]>;
}

/** The identity of a CNPG Cluster in the target Kubernetes cluster. */
export interface PostgresRef {
  name: Input<NonNullable<ManifestMetadata["name"]>>;
  namespace?: Input<ManifestMetadata["namespace"]>;
}

interface PostgresProps extends ObjectProps, ClusterTarget {
  target: PostgresRef;
}

const objectName = (id: string, name?: Input<string>) =>
  name ?? id.toLowerCase();

// Keep the underlying Alchemy resource type and logical ID unchanged.
const manifest = (
  id: string,
  apiVersion: string,
  kind: string,
  { cluster, namespace = "default", name, labels, annotations }: WorkloadProps,
  spec: Record<string, unknown>,
) =>
  Kubernetes.Manifest(id, {
    cluster,
    manifest: {
      apiVersion,
      kind,
      metadata: {
        name: objectName(id, name),
        namespace,
        ...(labels !== undefined && { labels }),
        ...(annotations !== undefined && { annotations }),
      },
      spec,
    },
  });

const onPostgres = (
  id: string,
  kind: string,
  { target, ...props }: PostgresProps,
  spec: Record<string, unknown>,
) =>
  manifest(
    id,
    postgresApi,
    kind,
    { ...props, namespace: target.namespace },
    { ...spec, cluster: { name: target.name } },
  );

interface SecretKeyReference {
  name: string;
  key: string;
}

type ReclaimPolicy = "retain" | "delete";
type ResourceQuantities = Record<string, string | number>;

/** Common CNPG cluster options. Use Kubernetes.Manifest for other CRD fields. */
interface ClusterOptions {
  instances?: number;
  imageName?: string;
  enableSuperuserAccess?: boolean;
  storage: {
    size?: string;
    storageClass?: string;
    pvcTemplate?: Record<string, unknown>;
  };
  affinity?: { nodeSelector?: Record<string, string> };
  resources?: { requests?: ResourceQuantities; limits?: ResourceQuantities };
  plugins?: {
    name: string;
    enabled?: boolean;
    isWALArchiver?: boolean;
    parameters?: Record<string, string>;
  }[];
}

export type ClusterProps = WorkloadProps & InputProps<ClusterOptions>;

export const Cluster = (
  id: string,
  { cluster, namespace, name, labels, annotations, ...spec }: ClusterProps,
) =>
  manifest(
    id,
    postgresApi,
    "Cluster",
    { cluster, namespace, name, labels, annotations },
    spec,
  );

interface SqlObjectProps extends Omit<PostgresProps, "name"> {
  /** PostgreSQL name, distinct from the Kubernetes object's name. */
  name: Input<string>;
  /** Kubernetes object name. Omit for a stack- and stage-scoped name. */
  resourceName?: Input<string>;
}

const sqlObjectName = Effect.fnUntraced(function* (
  id: string,
  resourceName?: Input<string>,
) {
  if (resourceName !== undefined) return resourceName;
  const { name: stack, stage } = yield* Stack;
  const path = yield* CurrentChain;
  // Unlike native providers, a Manifest wrapper names the object before
  // Alchemy allocates an instance ID. Hash the declaration identity instead.
  const digest = yield* Digest.Digest;
  const hash = yield* digest.digestHex(
    Digest.sha256,
    new TextEncoder().encode(JSON.stringify([stack, stage, path, id])),
  );
  const prefix = `${stack}-${id}-${stage}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .slice(0, 46)
    .replace(/-+$/, "");
  return `${prefix || "cnpg"}-${hash.slice(0, 16)}`;
}, Effect.provide(Digest.layerWebCrypto));

export type DatabaseRoleProps = SqlObjectProps &
  InputProps<{
    login?: boolean;
    /** Name of a basic-auth Secret in the Postgres namespace. */
    passwordSecret?: string;
    inRoles?: string[];
    reclaimPolicy?: ReclaimPolicy;
  }>;

export const DatabaseRole = (
  id: string,
  {
    name,
    resourceName,
    passwordSecret,
    login,
    inRoles,
    reclaimPolicy,
    ...target
  }: DatabaseRoleProps,
) =>
  Effect.gen(function* () {
    const kubernetesName = yield* sqlObjectName(id, resourceName);
    const role = yield* onPostgres(
      id,
      "DatabaseRole",
      { ...target, name: kubernetesName },
      {
        name,
        ...(passwordSecret !== undefined && {
          passwordSecret: { name: passwordSecret },
        }),
        ...(login !== undefined && { login }),
        ...(inRoles !== undefined && { inRoles }),
        ...(reclaimPolicy !== undefined && {
          databaseRoleReclaimPolicy: reclaimPolicy,
        }),
      },
    );
    // Include the SQL-name input and the role object in Alchemy's dependency
    // graph. A consumer of role.roleName must apply after the role.
    const sqlName = Effect.isEffect(name)
      ? Output.fromEffect(name.pipe(Effect.orDie))
      : Output.asOutput<string>(name);
    return Object.assign(role, {
      roleName: Output.map(
        Output.all(role.name, sqlName),
        ([, value]) => value,
      ),
    });
  });

export type DatabaseProps = SqlObjectProps &
  InputProps<{
    owner: string;
    reclaimPolicy?: ReclaimPolicy;
  }>;

export const Database = (
  id: string,
  { name, resourceName, owner, reclaimPolicy, ...target }: DatabaseProps,
) =>
  Effect.gen(function* () {
    const kubernetesName = yield* sqlObjectName(id, resourceName);
    return yield* onPostgres(
      id,
      "Database",
      { ...target, name: kubernetesName },
      {
        name,
        owner,
        ...(reclaimPolicy !== undefined && {
          databaseReclaimPolicy: reclaimPolicy,
        }),
      },
    );
  });

export type ObjectStoreProps = WorkloadProps &
  InputProps<{
    destinationPath: string;
    endpointURL?: string;
    s3Credentials?: {
      accessKeyId?: SecretKeyReference;
      secretAccessKey?: SecretKeyReference;
      region?: SecretKeyReference;
      inheritFromIAMRole?: boolean;
    };
    data?: { compression?: "gzip" | "bzip2" | "snappy" };
    wal?: { compression?: "gzip" | "bzip2" | "snappy" };
    retentionPolicy?: string;
  }>;

export const ObjectStore = (
  id: string,
  {
    cluster,
    namespace,
    name,
    labels,
    annotations,
    retentionPolicy,
    ...configuration
  }: ObjectStoreProps,
) =>
  manifest(
    id,
    barmanApi,
    "ObjectStore",
    { cluster, namespace, name, labels, annotations },
    {
      configuration,
      ...(retentionPolicy !== undefined && { retentionPolicy }),
    },
  );

export type ScheduledBackupProps = PostgresProps &
  InputProps<{
    /** CNPG expects a six-field cron expression, starting with seconds. */
    schedule: string;
    immediate?: boolean;
    suspend?: boolean;
    backupOwnerReference?: "none" | "self" | "cluster";
    /** Defaults to the Barman Cloud plugin. */
    plugin?: { name: string; parameters?: Record<string, string> };
  }>;

export const ScheduledBackup = (
  id: string,
  {
    schedule,
    immediate,
    suspend,
    backupOwnerReference,
    plugin,
    ...target
  }: ScheduledBackupProps,
) =>
  onPostgres(id, "ScheduledBackup", target, {
    schedule,
    ...(immediate !== undefined && { immediate }),
    ...(suspend !== undefined && { suspend }),
    ...(backupOwnerReference !== undefined && { backupOwnerReference }),
    method: "plugin",
    pluginConfiguration: plugin ?? { name: barmanPluginName },
  });
