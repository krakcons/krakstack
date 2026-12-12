import { Schema } from "effect";

import { splitMarkdown } from "@/services/docs/markdown.server";
import { DocsLocale, DocsMetadata, DocsSlug } from "@/services/docs/schema";

const Guide = Schema.Struct({
  ...DocsMetadata.fields,
  slug: DocsSlug,
  locale: DocsLocale,
});
type DocsPage = typeof Guide.Type & { source: string; sourceFile?: string };
const readGuide = async (path: string): Promise<DocsPage> => {
  const { metadata, body } = splitMarkdown(path, await Bun.file(path).text());
  return {
    ...Schema.decodeUnknownSync(Guide)(metadata),
    source: body,
    sourceFile: path,
  };
};
const loadGuides = async (root: string) => {
  const files = await Array.fromAsync(
    new Bun.Glob("*/registry/*.mdx").scan({ cwd: root }),
  );
  return Promise.all(files.map((file) => readGuide(`${root}/${file}`)));
};
import {
  getHtmlInstallItem,
  hasInstallationTabs,
} from "@/lib/registry-installation";
import {
  getRegistryGroup,
  getRegistryItemMeta,
  registryItems,
} from "@/lib/registry";

const locales = ["en", "fr"] as const;
const firstRegistryPageOrder = 4;

const loadConfigurationExamples = async () => {
  const [agents, bunfig, oxlint] = await Promise.all(
    ["AGENTS.md", "bunfig.toml", ".oxlintrc.json"].map((path) =>
      Bun.file(path).text(),
    ),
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
};

const loadComponentDescriptions = async (root: string, pattern: string) => {
  const pages: DocsPage[] = [];
  for (const locale of locales) {
    const glob = new Bun.Glob(`${pattern}/description.${locale}.md`);
    for await (const file of glob.scan({ cwd: root, onlyFiles: true })) {
      const path = `${root}/${file}`;
      const page = await readGuide(path);
      if (page.locale !== locale)
        throw new Error(`${path} does not match locale ${locale}`);
      pages.push(page);
    }
  }
  return pages;
};

// These registry items remain installable, but their documentation is superseded
// by the Notifications and Administration guides.
const supersededNotificationPages = new Set([
  "service-notification",
  "notification-channel-email-ses",
]);

const sectionByGroup = {
  Components: "components",
  Configuration: "configuration",
  Layers: "layers",
  Libraries: "libraries",
  Notifications: "notifications",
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

const registryPages = (
  reservedOrders: Set<number>,
  registryGuides: ReadonlyArray<DocsPage>,
  configurationExamples: ReadonlyMap<string, string>,
): DocsPage[] => {
  let nextOrder = firstRegistryPageOrder;
  const orderedItems = registryItems
    .filter((item) => !supersededNotificationPages.has(item.name))
    .map((item) => {
      while (reservedOrders.has(nextOrder)) nextOrder++;
      return { item, order: nextOrder++ };
    });
  return locales.flatMap((locale) =>
    orderedItems.map(({ item, order }) => {
      const meta = getRegistryItemMeta(item);
      const title = item.title ?? item.name;
      const guide = registryGuides.find(
        (page) => page.slug === item.name && page.locale === locale,
      );
      const htmlItem = getHtmlInstallItem(item.name);
      const source = withInstallSection(
        guide?.source ?? item.docs ?? `## Overview\n\n${item.description}`,
        item.name,
      );
      const example = configurationExamples.get(item.name);
      const createdAt = meta?.createdAt?.toISOString();
      const updatedAt = guide?.updatedAt ?? meta?.updatedAt?.toISOString();
      const dates = {
        ...(createdAt && { createdAt }),
        ...(updatedAt && { updatedAt }),
      };
      return {
        slug: item.name,
        legacySlugs: htmlItem
          ? [...(guide?.legacySlugs ?? []), htmlItem.name]
          : (guide?.legacySlugs ?? []),
        title: guide?.title ?? title,
        description: guide?.description ?? item.description,
        ...(guide?.icon !== undefined && { icon: guide.icon }),
        order,
        locale,
        section:
          item.name === "notification-menu"
            ? "notifications"
            : guide?.section === "assets"
              ? "assets"
              : sectionByGroup[getRegistryGroup(item)],
        ...dates,
        ...(guide?.sourceFile && { sourceFile: guide.sourceFile }),
        source: example ? `${source}\n\n${example}` : source,
      };
    }),
  );
};

export const loadRegistryDocsPages = async () => {
  const [
    contentPages,
    componentDescriptions,
    packageComponents,
    configurationExamples,
  ] = await Promise.all([
    loadGuides("src/content/docs"),
    Promise.all([
      loadComponentDescriptions("src/components", "*"),
      loadComponentDescriptions("src/services", "docs/components"),
      loadComponentDescriptions("src/services", "events/client/components/*"),
    ]).then((pages) => pages.flat()),
    loadComponentDescriptions("packages", "*/src/components/*"),
    loadConfigurationExamples(),
  ]);
  const registryGuides = [
    ...componentDescriptions,
    ...packageComponents.filter((page) =>
      registryItems.some(({ name }) => name === page.slug),
    ),
    ...contentPages,
  ];
  const standalonePages = packageComponents.filter(
    (page) => !registryItems.some(({ name }) => name === page.slug),
  );
  const reservedOrders = new Set(standalonePages.map((page) => page.order));
  for await (const file of new Bun.Glob("{en,fr}/**/*.md").scan({
    cwd: "public/content",
  })) {
    const path = `public/content/${file}`;
    const { metadata } = splitMarkdown(path, await Bun.file(path).text());
    reservedOrders.add(Schema.decodeUnknownSync(DocsMetadata)(metadata).order);
  }
  return [
    ...standalonePages,
    ...registryPages(reservedOrders, registryGuides, configurationExamples),
  ];
};
