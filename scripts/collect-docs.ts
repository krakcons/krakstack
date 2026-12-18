import { Effect, FileSystem, Schema } from "effect";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";
import { formatPlatformDependencies } from "@/services/docs/dependency-markdown";

import { splitMarkdown } from "@/services/docs/markdown.server";
import { DocsMetadata } from "@/services/docs/schema";
import {
  loadDocsItems,
  type DocsItemPage as DocsPage,
} from "@/services/docs/registry";

import {
  getHtmlInstallItem,
  getRegistryInstallation,
  hasInstallationTabs,
} from "@/lib/registry-installation";
import {
  getRegistryGroup,
  getConditionalLayerDependencies,
  getExternalRegistryDependencies,
  getLayerDependencies,
  getPackageDependencies,
  getRegistryItem,
  getRegistryItemMeta,
  getRegistryDocsSlug,
  registryItems,
  type RegistryItem,
  type LayerDependency,
} from "@/lib/registry";

const firstRegistryPageOrder = 4;

const loadConfigurationExamples = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;
  const [agents, bunfig, oxlint] = yield* Effect.all(
    [
      fs.readFileString("AGENTS.md"),
      fs.readFileString("bunfig.toml"),
      fs.readFileString(".oxlintrc.json"),
    ],
    { concurrency: 3 },
  );
  return new Map([
    ["agents", agents.replace(/^# AGENTS\s*$/m, "## AGENTS.md")],
    [
      "lint-format",
      [
        `## bunfig.toml\n\n\`\`\`\`toml\n${bunfig.trimEnd()}\n\`\`\`\``,
        `## .oxlintrc.json\n\n\`\`\`\`json\n${oxlint.trimEnd()}\n\`\`\`\``,
      ].join("\n\n"),
    ],
  ]);
});

const loadDescriptions = () =>
  loadDocsItems({
    itemsDir: ".",
    pattern: "{src,packages,registry}/**",
    platforms: [
      { name: "React", value: "react", registrySuffix: "" },
      { name: "Effect UI HTML", value: "html" },
    ],
    registry: { path: "registry.json", namespace: "@krak-stack" },
  });

const sectionByGroup = {
  Components: "components",
  Configuration: "configuration",
  Libraries: "libraries",
  Modules: "modules",
  Notifications: "notifications",
  Providers: "providers",
  Registry: "registry",
  Services: "services",
} satisfies Record<string, string>;

const withInstallSection = (source: string, name: string) => {
  if (hasInstallationTabs(name)) return source;
  if (/^## (?:Install|Installation)\s*$/m.test(source)) return source;

  const section = `\n\n## Install\n\n\`\`\`bash\nbunx shadcn@latest add @krak-stack/${name}\n\`\`\``;
  const nextHeading = source.indexOf("\n## ", source.indexOf("\n") + 1);
  return nextHeading === -1
    ? `${source}${section}`
    : `${source.slice(0, nextHeading)}${section}${source.slice(nextHeading)}`;
};

const dependencyAppendix = (page: DocsPage, item?: RegistryItem) => {
  // Docs are generated before Vite compiles Paraglide. These messages are
  // static build-time copy, so read the translation catalogs directly.
  const copy = page.locale === "fr" ? fr : en;
  const html =
    item && !page.serviceSetup ? getHtmlInstallItem(item.name) : undefined;
  const conditions = {
    "custom-s3": copy.registry_docs_s3_endpoint_condition,
    "asset-workflows": copy.registry_docs_asset_workflows_condition,
    "asset-scanning": copy.registry_docs_asset_scanning_condition,
    "event-storage": copy.registry_docs_event_storage_condition,
    "event-subscribers": copy.registry_docs_event_subscribers_condition,
    "notification-delivery": copy.registry_docs_notification_delivery_condition,
    "notification-reminders":
      copy.registry_docs_notification_reminders_condition,
  };
  const entries = (title: string, values?: readonly string[]) =>
    values?.length
      ? [
          `**${title}**\n\n${[...new Set(values)].map((value) => `- ${value}`).join("\n")}`,
        ]
      : [];
  const link = (label: string, href: string) => `[\`${label}\`](${href})`;
  const docsHref = (slug: string) =>
    `/${page.locale}/docs/${encodeURIComponent(slug)}`;
  const packageLink = (dependency: string) => {
    const versionAt = dependency.indexOf("@", 1);
    const name = versionAt === -1 ? dependency : dependency.slice(0, versionAt);
    return link(
      dependency,
      `https://www.npmjs.com/package/${encodeURIComponent(name)}`,
    );
  };
  const primitiveLink = (dependency: string) =>
    link(
      dependency,
      dependency.startsWith("@effectcn/")
        ? "https://www.effectcn.com/"
        : `https://ui.shadcn.com/docs/components/${encodeURIComponent(dependency)}`,
    );
  const registryLink = (dependency: string) =>
    dependency.startsWith("@krak-stack/")
      ? link(
          dependency,
          docsHref(
            getRegistryDocsSlug(dependency.slice("@krak-stack/".length)),
          ),
        )
      : /^https?:\/\//.test(dependency)
        ? link(dependency, encodeURI(dependency))
        : primitiveLink(dependency);
  const effectSource =
    "https://github.com/Effect-TS/effect/blob/main/packages/effect/src";
  const s3Source =
    "https://github.com/alchemy-run/distilled/tree/main/packages/s3#use-it-with-your-own-keys";
  const layerLinks = {
    "cluster-sharding": `${effectSource}/cluster/Sharding.ts`,
    "cluster-message-storage": `${effectSource}/cluster/MessageStorage.ts`,
    "sql-client": `${effectSource}/sql/SqlClient.ts`,
    "s3-credentials": s3Source,
    "s3-endpoint": s3Source,
    "http-client": `${effectSource}/http/HttpClient.ts`,
    "file-system": `${effectSource}/FileSystem.ts`,
    "workflow-engine": docsHref("workflow-layer"),
    otlp: docsHref("service-opentelemetry"),
    dns: `${effectSource}/net/Dns.ts`,
    "notification-transports": docsHref("notifications"),
    "reminder-handlers": docsHref("notifications"),
    clamav: docsHref("clamav"),
  } satisfies Record<LayerDependency, string>;
  const layerLink = (dependency: LayerDependency) =>
    link(dependency, layerLinks[dependency]);
  const perPlatform = (
    read: (variant?: RegistryItem) => readonly string[] | undefined,
    format: (dependency: string) => string,
  ) =>
    formatPlatformDependencies(
      [
        { name: "React", dependencies: read(item) },
        ...(html ? [{ name: "Effect UI HTML", dependencies: read(html) }] : []),
      ],
      format,
    );
  const groups = [
    ...entries(
      copy.registry_docs_service_dependencies,
      getLayerDependencies(page.slug, item)?.map(layerLink),
    ),
    ...entries(
      copy.registry_docs_conditional_service_dependencies,
      getConditionalLayerDependencies(page.slug, item)?.map(
        ({ dependency, when }) =>
          `${layerLink(dependency)} — ${conditions[when]}`,
      ),
    ),
    ...entries(
      copy.registry_docs_packages,
      perPlatform(
        (variant) => getPackageDependencies(page.slug, variant),
        packageLink,
      ),
    ),
    ...entries(
      copy.registry_docs_dev_dependencies,
      perPlatform((variant) => variant?.devDependencies, packageLink),
    ),
    ...entries(
      copy.registry_docs_registry_dependencies,
      perPlatform((variant) => variant?.registryDependencies, registryLink),
    ),
    ...entries(
      copy.registry_docs_external_primitives,
      perPlatform(
        (variant) => getExternalRegistryDependencies(variant, page.sourceFile),
        primitiveLink,
      ),
    ),
  ];
  return groups.length
    ? `## ${copy.registry_docs_dependencies}\n\n${groups.join("\n\n")}`
    : undefined;
};

const registryPage = (
  { itemExamples, ...guide }: DocsPage,
  item: RegistryItem,
  order: number,
  example?: string,
): DocsPage => {
  const meta = getRegistryItemMeta(item);
  const htmlItem = getHtmlInstallItem(item.name);
  const source = guide.serviceSetup
    ? guide.source
    : withInstallSection(guide.source, item.name);
  const platforms = (itemExamples?.platforms ?? []).flatMap((platform) => {
    const { value } = platform;
    if (value !== "react" && value !== "html") return [];
    const { packagePath, packageName } = getRegistryInstallation(item, value);
    return packagePath
      ? [{ ...platform, packagePath, packageCommand: `bun add ${packageName}` }]
      : [];
  });
  const createdAt = meta?.createdAt?.toISOString() ?? guide.createdAt;
  const updatedAt = guide.updatedAt ?? meta?.updatedAt?.toISOString();
  return {
    ...guide,
    legacySlugs: [
      ...new Set([
        ...(guide.legacySlugs ?? []),
        ...(htmlItem ? [htmlItem.name] : []),
      ]),
    ],
    order,
    section:
      item.name === "notification-menu"
        ? "notifications"
        : sectionByGroup[getRegistryGroup(item)],
    ...(createdAt && { createdAt }),
    ...(updatedAt && { updatedAt }),
    ...(platforms.length > 0 && { itemExamples: { platforms } }),
    source: example ? `${source}\n\n${example}` : source,
  };
};

const packagePage = (page: DocsPage): DocsPage => {
  if (page.slug === "charts" && page.itemExamples) {
    return {
      ...page,
      itemExamples: {
        platforms: page.itemExamples.platforms.map((platform) => ({
          ...platform,
          packageCommand: "bun add @tanstack/charts @krak-stack/registry",
          packagePath:
            platform.value === "react"
              ? "@tanstack/charts/react"
              : "@krak-stack/registry/charts/html",
          dependencies: ["@tanstack/charts", "@krak-stack/registry"],
        })),
      },
    };
  }
  const feature = /^packages\/notifications\/src\/components\/([^/]+)\//.exec(
    page.sourceFile ?? "",
  )?.[1];
  if (!feature || !page.itemExamples) return page;
  return {
    ...page,
    itemExamples: {
      packageCommand: "bun add @krak-stack/notifications @krak-stack/registry",
      packageStylesheet: "@krak-stack/notifications/tailwind.css",
      platforms: page.itemExamples.platforms.map((platform) => ({
        ...platform,
        packagePath: `@krak-stack/notifications/admin/${feature}/${platform.value}`,
      })),
    },
  };
};

export const loadRegistryDocsPages = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;
  const [guides, configurationExamples] = yield* Effect.all(
    [loadDescriptions(), loadConfigurationExamples],
    { concurrency: 2 },
  );
  const catalogNames = new Set(registryItems.map(({ name }) => name));
  const reservedOrders = new Set(
    guides
      .filter(({ slug }) => !catalogNames.has(slug))
      .map(({ order }) => order),
  );
  for (const file of yield* fs.glob(["{en,fr}/**/*.md", "!{en,fr}/**/*.md/"], {
    root: "public/content",
  })) {
    const path = `public/content/${file}`;
    const { metadata } = splitMarkdown(path, yield* fs.readFileString(path));
    reservedOrders.add(Schema.decodeUnknownSync(DocsMetadata)(metadata).order);
  }
  const documented = new Set(guides.map(({ slug }) => slug));
  const catalogOrders = new Map<string, number>();
  let nextOrder = firstRegistryPageOrder;
  for (const { name } of registryItems) {
    if (!documented.has(name)) continue;
    while (reservedOrders.has(nextOrder)) nextOrder++;
    catalogOrders.set(name, nextOrder++);
  }
  return guides.map((guide) => {
    const item = getRegistryItem(guide.slug);
    const order = catalogOrders.get(guide.slug);
    const page =
      item && order !== undefined
        ? registryPage(
            guide,
            item,
            order,
            configurationExamples.get(guide.slug),
          )
        : packagePage(guide);
    return { ...page, appendix: dependencyAppendix(page, item) };
  });
});
