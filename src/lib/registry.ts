import registry from "../../registry.json";
import { Option, Schema } from "effect";

const NEW_REGISTRY_ITEM_DAYS = 14;
const RegistryItemDateSchema = Schema.DateFromString.pipe(
  Schema.check(
    Schema.makeFilter((date) =>
      Number.isNaN(date.getTime()) ? "Expected a valid date" : undefined,
    ),
  ),
);
const RegistryItemMetaSchema = Schema.Struct({
  createdAt: Schema.optional(RegistryItemDateSchema),
  updatedAt: Schema.optional(RegistryItemDateSchema),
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

// Platform variants are install targets, not separate catalog entries.
export const registryItems = installItems.filter(
  ({ name }) =>
    !name.endsWith("-html") || !installItemsByName.has(name.slice(0, -5)),
);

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

export function getRegistryItem(slug: string) {
  return installItemsByName.get(slug);
}

export const getRegistryRendererPath = (
  item: Pick<RegistryItem, "files"> | undefined,
  platform: "react" | "html",
) => {
  for (const { path } of item?.files ?? []) {
    const [, renderer] =
      /^(?:packages\/[^/]+\/)?src\/(?:components\/[^/]+|lib\/[^/]+\/[^/]+|services\/docs\/components|services\/[^/]+\/client\/components\/[^/]+)\/(react\.tsx?|html\.ts)$/.exec(
        path,
      ) ?? [];
    if (renderer?.startsWith(`${platform}.`)) return path;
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
    .replace(/\/(?:react\.tsx?|html\.ts)$/, "");

export function getRegistryGroup(item: RegistryItem) {
  if (item.name === "docs" || item.name === "docs-html") return "Services";
  if (
    [
      "service-opentelemetry",
      "service-cloudflare-ai-gateway",
      "embedding-layer",
      "workflow-layer",
    ].includes(item.name)
  ) {
    return "Layers";
  }
  if (
    [
      "query-helpers",
      "access",
      "httpapi-toolkit",
      "httpapi-cli",
      "httpapi-adapter",
      "localization",
      "seo",
      "webfetch-toolkit",
      "rich-text",
      "email-document",
    ].includes(item.name)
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
