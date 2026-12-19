import registry from "../../registry.json";
import packagePrimitives from "./package-registry-primitives.generated.json";
import { Option, Schema } from "effect";

const NEW_REGISTRY_ITEM_DAYS = 14;
const RegistryItemDateSchema = Schema.DateFromString.pipe(
  Schema.check(
    Schema.makeFilter((date) =>
      Number.isNaN(date.getTime()) ? "Expected a valid date" : undefined,
    ),
  ),
);
const LayerDependencySchema = Schema.Literals([
  "cluster-sharding",
  "cluster-message-storage",
  "sql-client",
  "s3-credentials",
  "s3-endpoint",
  "http-client",
  "file-system",
  "workflow-engine",
  "otlp",
  "clamav",
  "dns",
  "notification-transports",
  "reminder-handlers",
]).annotate({ identifier: "LayerDependency" });
export type LayerDependency = typeof LayerDependencySchema.Type;

const ConditionalLayerSchema = Schema.Struct({
  dependency: LayerDependencySchema,
  when: Schema.Literals([
    "custom-s3",
    "asset-workflows",
    "asset-scanning",
    "event-storage",
    "event-subscribers",
    "notification-delivery",
    "notification-reminders",
  ]),
}).annotate({ identifier: "ConditionalLayer" });
export type ConditionalLayer = typeof ConditionalLayerSchema.Type;

const RegistryItemMetaSchema = Schema.Struct({
  createdAt: Schema.optional(RegistryItemDateSchema),
  updatedAt: Schema.optional(RegistryItemDateSchema),
  section: Schema.optional(Schema.String),
  layerDependencies: Schema.optional(Schema.Array(LayerDependencySchema)),
  conditionalLayerDependencies: Schema.optional(
    Schema.Array(ConditionalLayerSchema),
  ),
  externalRegistryDependencies: Schema.optional(
    Schema.Array(
      Schema.String.check(Schema.isPattern(/^(?:@effectcn\/)?[a-z0-9-]+$/)),
    ),
  ),
}).annotate({ identifier: "RegistryItemMeta" });
const decodeRegistryItemMeta = Schema.decodeUnknownOption(
  RegistryItemMetaSchema,
);

export type RegistryItem = (typeof registry.items)[number] & {
  docs?: string;
};

const installItems: readonly RegistryItem[] = registry.items;
const installItemsByName = new Map(
  installItems.map((item) => [item.name, item]),
);

// Renderer names are install targets; keep one catalog entry per component.
export const registryItems = installItems.filter(({ name }) => {
  const base = name.replace(/-(react|html)$/, "");
  return base === name || !installItemsByName.has(base);
});

export const isRegistryItemNew = (
  item: { meta?: unknown },
  now = new Date(),
) => {
  const meta = decodeRegistryItemMeta(item.meta);
  if (Option.isNone(meta) || !meta.value.createdAt) return false;

  const age = now.getTime() - meta.value.createdAt.getTime();
  return age >= 0 && age < NEW_REGISTRY_ITEM_DAYS * 24 * 60 * 60 * 1000;
};

export const getRegistryItemMeta = (item: { meta?: unknown }) =>
  Option.getOrUndefined(decodeRegistryItemMeta(item.meta));

// npm-only docs pages do not have shadcn registry items.
const packageLayerDependencies = new Map<string, readonly LayerDependency[]>([
  ["assets", ["sql-client", "s3-credentials", "http-client"]],
  ["webhooks", ["sql-client", "workflow-engine", "dns"]],
  ["notifications", ["sql-client"]],
]);

const packageConditionalLayers = new Map<string, readonly ConditionalLayer[]>([
  [
    "assets",
    [
      { dependency: "s3-endpoint", when: "custom-s3" },
      { dependency: "workflow-engine", when: "asset-workflows" },
      { dependency: "clamav", when: "asset-scanning" },
    ],
  ],
  [
    "notifications",
    [
      { dependency: "notification-transports", when: "notification-delivery" },
      { dependency: "reminder-handlers", when: "notification-reminders" },
    ],
  ],
]);

export const getRegistryDocsSlug = (name: string) => {
  const base = name.replace(/-react$/, "");
  return base === "service-events" ? "events" : base;
};

// The npm guide and the source-install item share service requirements, not install lists.
const serviceMetadataForDocs = (slug: string, item?: RegistryItem) => {
  const source =
    item ?? (slug === "events" ? getRegistryItem("service-events") : undefined);
  return source && getRegistryItemMeta(source);
};

export const getLayerDependencies = (slug: string, item?: RegistryItem) =>
  serviceMetadataForDocs(slug, item)?.layerDependencies ??
  packageLayerDependencies.get(slug);

export const getConditionalLayerDependencies = (
  slug: string,
  item?: RegistryItem,
) =>
  serviceMetadataForDocs(slug, item)?.conditionalLayerDependencies ??
  packageConditionalLayers.get(slug);

const guidePackages = new Map<string, readonly string[]>([
  [
    "assets",
    [
      "@krak-stack/registry",
      "@distilled.cloud/s3",
      "@effect/sql-pg",
      "@xberg-io/xberg",
      "effect",
    ],
  ],
  ["events", ["@krak-stack/registry", "effect"]],
  ["webhooks", ["@krak-stack/registry", "effect"]],
  ["speech", ["@krak-stack/registry", "effect"]],
  ["notifications", ["@krak-stack/notifications", "@effect/sql-pg", "effect"]],
  [
    "notifications-administration",
    ["@krak-stack/notifications", "@krak-stack/registry"],
  ],
]);

export const getPackageDependencies = (slug: string, item?: RegistryItem) =>
  item?.dependencies ?? guidePackages.get(slug);

const packagePrimitivesByDirectory = new Map(Object.entries(packagePrimitives));

export const getExternalRegistryDependencies = (
  item: RegistryItem | undefined,
  editSource?: string,
) =>
  item
    ? getRegistryItemMeta(item)?.externalRegistryDependencies
    : packagePrimitivesByDirectory.get(
        editSource?.replace(/\/description\.[^.]+\.md$/, "") ?? "",
      );

export function getRegistryItem(slug: string) {
  return installItemsByName.get(slug);
}

export const getRegistryRendererPath = (
  item: Pick<RegistryItem, "files"> | undefined,
  platform: "react" | "html",
) => {
  for (const { path } of item?.files ?? []) {
    const [, renderer] =
      /^(?:packages\/[^/]+\/)?src\/(?:components\/[^/]+|lib\/[^/]+\/[^/]+|services\/docs\/components|services\/[^/]+\/client\/components\/[^/]+)\/(react|html)\/index\.tsx?$/.exec(
        path,
      ) ?? [];
    if (renderer === platform) return path;
  }
};

export const getRegistryRendererDirectory = (
  item: Pick<RegistryItem, "files"> | undefined,
  platform: "react" | "html",
) =>
  getRegistryRendererPath(item, platform)
    ?.replace(/^src\/services\/docs\/components\//, "docs/")
    .replace(/^src\/services\/([^/]+)\/client\/components\//, "$1/")
    .replace(/^(?:packages\/[^/]+\/)?src\/(?:components|lib)\//, "")
    .replace(/\/(?:react|html)\/index\.tsx?$/, "");

export function getRegistryGroup(item: RegistryItem) {
  if (getRegistryItemMeta(item)?.section === "modules") return "Modules";
  if (item.name === "docs" || item.name === "docs-html") return "Services";
  if (item.type === "registry:lib" && item.name.startsWith("provider-"))
    return "Providers";
  if (
    item.type === "registry:lib" &&
    item.files?.some(({ path }) => path.startsWith("src/lib/"))
  ) {
    return "Libraries";
  }
  if (
    [
      "notification-menu",
      "service-notification",
      "notification-channel-email-ses",
    ].includes(item.name)
  ) {
    return "Notifications";
  }
  if (["agents", "lint-format"].includes(item.name)) return "Configuration";
  if (item.type === "registry:block" || item.type === "registry:component") {
    return "Components";
  }
  if (item.type === "registry:lib") return "Services";
  return "Registry";
}
