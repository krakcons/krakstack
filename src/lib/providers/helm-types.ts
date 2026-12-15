export const helmTypeTargets = [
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
];
