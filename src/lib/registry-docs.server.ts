import { Schema } from "effect";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AssetsAccess } from "@krak-stack/assets/access";
import { AccessTable } from "@/lib/access/table/react";

import {
  compileDocsMarkdown,
  compileMdxDocsPage,
  loadMdxDocsDirectory,
} from "@/lib/docs.server";
import {
  DocsPageSchema,
  type DocsPage,
  type DocsSection,
} from "@krak-stack/registry/docs";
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
      const page = compileMdxDocsPage(path, await Bun.file(path).text());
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
} satisfies Record<string, DocsSection>;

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
  contentPages: ReadonlyArray<DocsPage>,
  registryGuides: ReadonlyArray<DocsPage>,
  configurationExamples: ReadonlyMap<string, string>,
): DocsPage[] => {
  const reservedOrders = new Set(contentPages.map((page) => page.order));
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
      const compiled = compileDocsMarkdown(
        example ? `${source}\n\n${example}` : source,
      );

      return Schema.decodeSync(DocsPageSchema)({
        slug: item.name,
        path: `/docs/${item.name}`,
        legacySlugs: htmlItem
          ? [...(guide?.legacySlugs ?? []), htmlItem.name]
          : guide?.legacySlugs,
        title: guide?.title ?? title,
        description: guide?.description ?? item.description,
        icon: guide?.icon,
        order,
        locale,
        section:
          item.name === "notification-menu"
            ? "notifications"
            : guide?.section === "assets"
              ? "assets"
              : sectionByGroup[getRegistryGroup(item)],
        type: "reference",
        createdAt: meta?.createdAt?.toISOString(),
        updatedAt: guide?.updatedAt ?? meta?.updatedAt?.toISOString(),
        sourceFile:
          guide?.sourceFile ??
          `src/content/docs/${locale}/registry/${item.name}.mdx`,
        ...compiled,
      });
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
    loadMdxDocsDirectory("src/content/docs"),
    loadComponentDescriptions("src/components", "*"),
    loadComponentDescriptions("packages", "*/src/components/*"),
    loadConfigurationExamples(),
  ]);
  const registryGuides = [
    ...componentDescriptions,
    ...packageComponents.filter((page) =>
      registryItems.some(({ name }) => name === page.slug),
    ),
    ...contentPages.filter((page) => page.sourceFile.includes("/registry/")),
  ];
  const standalonePages = contentPages
    .filter((page) => !page.sourceFile.includes("/registry/"))
    .concat(
      packageComponents.filter(
        (page) => !registryItems.some(({ name }) => name === page.slug),
      ),
    )
    .map((page) => {
      if (page.path !== "/docs/assets") return page;
      const fr = page.locale === "fr";
      const matrix = renderToStaticMarkup(
        createElement(AccessTable, {
          access: AssetsAccess,
          locale: page.locale,
          labels: fr
            ? {
                roles: {
                  owner: "Propriétaire",
                  admin: "Administrateur",
                  member: "Membre",
                },
                permissions: {
                  asset: {
                    label: "Fichier",
                    actions: {
                      list: "Lister",
                      read: "Lire",
                      create: "Téléverser",
                      update: "Remplacer",
                      delete: "Supprimer",
                    },
                  },
                },
              }
            : {
                permissions: {
                  asset: {
                    label: "File",
                    actions: {
                      list: "List",
                      read: "Read",
                      create: "Upload",
                      update: "Replace",
                      delete: "Delete",
                    },
                  },
                },
              },
        }),
      );
      return {
        ...page,
        html: page.html.replace("<p>{{assets-access-table}}</p>", () => matrix),
      };
    });
  return [
    ...standalonePages,
    ...registryPages(standalonePages, registryGuides, configurationExamples),
  ];
};
