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

export const getRegistryRendererDirectory = (
  item: Pick<RegistryItem, "files"> | undefined,
  platform: "react" | "html",
) => {
  for (const { path } of item?.files ?? []) {
    const [, directory, renderer] =
      /^src\/components\/([^/]+)\/(react\.tsx?|html\.ts)$/.exec(path) ?? [];
    if (renderer?.startsWith(`${platform}.`)) return directory;
  }
};

export function getRegistryGroup(item: RegistryItem) {
  if (
    [
      "service-database",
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
      "docs",
      "documentation-toolkit",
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
      "copy-button",
      "date-picker",
      "time-picker",
      "select-with-custom-input",
      "toast",
      "cron-expression-editor",
      "phone-number-input",
      "image-crop-editor",
      "timezone-select",
      "async-action-button",
      "unsaved-changes-guard",
      "danger-confirmation",
      "editable-text",
      "rich-text-editor",
      "email-editor",
      "email-composer",
      "presence-transition",
      "auto-height",
      "animated-list",
      "animated-number",
      "app-switcher",
      "copy-value",
      "bulk-list-input",
      "choice-cards",
      "upload-attachment",
      "color-picker",
      "error-component",
      "file-picker",
      "map-menu",
      "icon-input",
      "loading",
      "pagination",
      "stepper",
      "virtualized-combobox",
    ].includes(item.name)
  ) {
    return "Components";
  }
  if (
    [
      "notification-menu",
      "service-notification",
      "notification-channel-email-ses",
      "notification-persistence",
    ].includes(item.name)
  ) {
    return "Notifications";
  }
  if (["agents", "lint-format"].includes(item.name)) return "Configuration";
  if (item.type === "registry:block") return "Components";
  if (item.type === "registry:lib") return "Services";
  return "Registry";
}
