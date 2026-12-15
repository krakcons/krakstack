import type { Schema } from "effect";

type Chart = {
  repo?: string;
  oci?: string;
  chart: string;
  version: string;
  source: string;
  values: string;
  binding: string;
  includeCrds: boolean;
  crdKinds?: readonly string[];
  templateArgs?: readonly string[];
  fallbackValuesSchema?: Schema.JsonObject;
  crdUrl?: string;
  omitValueAnnotations?: boolean;
};

type HelmTypeTarget = {
  output: string;
  schemas: string;
  reference: string;
  resources: string;
  charts: readonly Chart[];
  index?: string;
};

const provider = (name: string, charts: readonly Chart[]): HelmTypeTarget => {
  const dir = `src/lib/providers/${name}`;
  return {
    output: `${dir}/types.generated.ts`,
    schemas: `${dir}/schemas.generated.ts`,
    reference: `${dir}/reference.generated.md`,
    resources: `${dir}/resources.generated.ts`,
    index: `${dir}/index.ts`,
    charts,
  };
};

export const helmTypeTargets: readonly HelmTypeTarget[] = [
  {
    output: "src/lib/providers/cnpg/types.generated.ts",
    schemas: "src/lib/providers/cnpg/schemas.generated.ts",
    reference: "src/lib/providers/cnpg/reference.generated.md",
    resources: "src/lib/providers/cnpg/resources.generated.ts",
    charts: [
      {
        repo: "https://cloudnative-pg.github.io/charts",
        chart: "cloudnative-pg",
        version: "0.29.0",
        source:
          "https://github.com/cloudnative-pg/charts/tree/cloudnative-pg-v0.29.0/charts/cloudnative-pg",
        values: "OperatorValues",
        binding: "Operator",
        includeCrds: true,
      },
      {
        repo: "https://cloudnative-pg.github.io/charts",
        chart: "plugin-barman-cloud",
        version: "0.7.0",
        source:
          "https://github.com/cloudnative-pg/charts/tree/plugin-barman-cloud-v0.7.0/charts/plugin-barman-cloud",
        values: "BarmanPluginV070Values",
        binding: "BarmanPluginV070",
        includeCrds: false,
      },
      {
        repo: "https://cloudnative-pg.github.io/charts",
        chart: "plugin-barman-cloud",
        version: "0.8.0",
        source:
          "https://github.com/cloudnative-pg/charts/tree/plugin-barman-cloud-v0.8.0/charts/plugin-barman-cloud",
        values: "BarmanPluginValues",
        binding: "BarmanPlugin",
        includeCrds: true,
      },
      {
        repo: "https://cloudnative-pg.github.io/charts",
        chart: "cluster",
        version: "0.9.0",
        source:
          "https://github.com/cloudnative-pg/charts/tree/cluster-v0.9.0/charts/cluster",
        values: "ClusterChartValues",
        binding: "ClusterChart",
        includeCrds: false,
      },
      {
        repo: "https://cloudnative-pg.github.io/charts",
        chart: "cnpg-sandbox",
        version: "0.6.1",
        source:
          "https://github.com/cloudnative-pg/charts/tree/main/charts/cnpg-sandbox",
        values: "SandboxValues",
        binding: "Sandbox",
        // Bundled operator and monitoring schemas are not canonical here.
        includeCrds: false,
      },
      {
        repo: "https://cloudnative-pg.github.io/charts",
        chart: "pgbench",
        version: "0.1.0",
        source:
          "https://github.com/cloudnative-pg/charts/tree/main/charts/pgbench",
        values: "PgbenchValues",
        binding: "Pgbench",
        includeCrds: false,
      },
    ],
  },
  {
    output: "src/lib/providers/keel/types.generated.ts",
    schemas: "src/lib/providers/keel/schemas.generated.ts",
    reference: "src/lib/providers/keel/reference.generated.md",
    resources: "src/lib/providers/keel/resources.generated.ts",
    charts: [
      {
        repo: "https://keel-hq.github.io/keel",
        chart: "keel",
        version: "v1.2.2",
        source: "https://github.com/keel-hq/keel/tree/keel-v1.2.2/chart/keel",
        values: "KeelValues",
        binding: "Keel",
        includeCrds: false,
        fallbackValuesSchema: {
          type: "object",
          additionalProperties: true,
          properties: {
            helmProvider: {
              type: "object",
              additionalProperties: true,
              properties: { enabled: { type: "boolean" } },
            },
            polling: {
              type: "object",
              additionalProperties: true,
              properties: {
                enabled: { type: "boolean" },
                defaultSchedule: { type: "string" },
              },
            },
            service: {
              type: "object",
              additionalProperties: true,
              properties: { enabled: { type: "boolean" } },
            },
            nodeSelector: {
              type: "object",
              additionalProperties: { type: "string" },
            },
          },
        },
      },
    ],
  },
  {
    output: "src/lib/providers/longhorn/types.generated.ts",
    schemas: "src/lib/providers/longhorn/schemas.generated.ts",
    reference: "src/lib/providers/longhorn/reference.generated.md",
    resources: "src/lib/providers/longhorn/resources.generated.ts",
    charts: [
      {
        repo: "https://charts.longhorn.io",
        chart: "longhorn",
        version: "1.12.0",
        source: "https://github.com/longhorn/longhorn/tree/v1.12.0/chart",
        values: "LonghornValues",
        binding: "Longhorn",
        includeCrds: true,
        fallbackValuesSchema: {
          type: "object",
          additionalProperties: true,
          properties: {
            persistence: {
              type: "object",
              additionalProperties: true,
              properties: {
                defaultClass: { type: "boolean" },
                defaultClassReplicaCount: { type: "integer" },
                reclaimPolicy: { enum: ["Retain", "Delete"] },
              },
            },
            defaultBackupStore: {
              type: "object",
              additionalProperties: true,
              properties: {
                backupTarget: { type: ["string", "null"] },
                backupTargetCredentialSecret: { type: ["string", "null"] },
                pollInterval: { type: ["integer", "null"], minimum: 0 },
              },
            },
          },
        },
      },
    ],
  },
  provider("percona", [
    {
      repo: "https://percona.github.io/percona-helm-charts/",
      chart: "ps-operator",
      version: "1.2.0",
      source:
        "https://github.com/percona/percona-helm-charts/tree/ps-operator-1.2.0/charts/ps-operator",
      values: "PerconaOperatorValues",
      binding: "PerconaOperator",
      includeCrds: true,
      crdKinds: ["PerconaServerMySQL"],
    },
  ]),
  provider("traefik", [
    {
      repo: "https://traefik.github.io/charts",
      chart: "traefik",
      version: "41.1.0",
      source:
        "https://github.com/traefik/traefik-helm-chart/tree/v41.1.0/traefik",
      values: "TraefikValues",
      binding: "Traefik",
      includeCrds: true,
      crdKinds: ["Middleware"],
    },
  ]),
  provider("metrics-server", [
    {
      repo: "https://kubernetes-sigs.github.io/metrics-server/",
      chart: "metrics-server",
      version: "3.13.1",
      source:
        "https://github.com/kubernetes-sigs/metrics-server/tree/metrics-server-helm-chart-3.13.1/charts/metrics-server",
      values: "MetricsServerValues",
      binding: "MetricsServer",
      includeCrds: false,
    },
  ]),
  provider("kubeai", [
    {
      repo: "https://www.kubeai.org",
      chart: "kubeai",
      version: "0.23.4",
      source:
        "https://github.com/substratusai/kubeai/tree/v0.23.4/charts/kubeai",
      values: "KubeAiValues",
      binding: "KubeAi",
      includeCrds: true,
    },
    {
      repo: "https://www.kubeai.org",
      chart: "models",
      version: "0.23.4",
      source:
        "https://github.com/substratusai/kubeai/tree/v0.23.4/charts/models",
      values: "KubeAiModelsValues",
      binding: "KubeAiModels",
      includeCrds: false,
    },
  ]),
  provider("cert-manager", [
    {
      repo: "https://charts.jetstack.io",
      chart: "cert-manager",
      version: "v1.21.0",
      source:
        "https://github.com/cert-manager/cert-manager/tree/v1.21.0/deploy/charts/cert-manager",
      values: "CertManagerValues",
      binding: "CertManager",
      includeCrds: true,
      crdKinds: ["Issuer", "Certificate"],
      templateArgs: ["--set", "crds.enabled=true"],
    },
    {
      repo: "https://charts.jetstack.io",
      chart: "cert-manager",
      version: "v1.21.2",
      source:
        "https://github.com/cert-manager/cert-manager/tree/v1.21.2/deploy/charts/cert-manager",
      values: "CertManagerV1212Values",
      binding: "CertManagerV1212",
      // The v1.21.0 target already owns the shared Certificate and Issuer bindings.
      includeCrds: false,
    },
  ]),
  provider("clickhouse", [
    {
      oci: "oci://ghcr.io/clickhouse/clickhouse-operator-helm",
      chart: "clickhouse-operator-helm",
      version: "0.0.8",
      source: "https://github.com/ClickHouse/clickhouse-operator",
      values: "ClickHouseOperatorValues",
      binding: "ClickHouseOperator",
      includeCrds: true,
    },
  ]),
  provider("grafana", [
    {
      oci: "oci://ghcr.io/grafana-community/helm-charts/grafana",
      chart: "grafana",
      version: "12.7.3",
      source:
        "https://github.com/grafana-community/helm-charts/tree/grafana-12.7.3/charts/grafana",
      values: "GrafanaValues",
      binding: "Grafana",
      includeCrds: false,
    },
  ]),
  provider("opentelemetry", [
    {
      repo: "https://open-telemetry.github.io/opentelemetry-helm-charts",
      chart: "opentelemetry-collector",
      version: "0.165.0",
      source:
        "https://github.com/open-telemetry/opentelemetry-helm-charts/tree/opentelemetry-collector-0.165.0/charts/opentelemetry-collector",
      values: "OpenTelemetryGatewayValues",
      binding: "OpenTelemetryGateway",
      includeCrds: false,
    },
    {
      repo: "https://open-telemetry.github.io/opentelemetry-helm-charts",
      chart: "opentelemetry-operator",
      version: "0.124.1",
      source:
        "https://github.com/open-telemetry/opentelemetry-helm-charts/tree/opentelemetry-operator-0.124.1/charts/opentelemetry-operator",
      values: "OpenTelemetryOperatorValues",
      binding: "OpenTelemetryOperator",
      includeCrds: true,
      crdKinds: ["OpenTelemetryCollector"],
      omitValueAnnotations: true,
    },
  ]),
  provider("gateway-api", [
    {
      chart: "gateway-api",
      version: "v1.5.1",
      source: "https://github.com/kubernetes-sigs/gateway-api/tree/v1.5.1",
      crdUrl:
        "https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.5.1/standard-install.yaml",
      values: "",
      binding: "",
      includeCrds: true,
      crdKinds: ["HTTPRoute", "ReferenceGrant"],
    },
  ]),
];
