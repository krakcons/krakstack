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
  getRegistryItem,
  getRegistryItemMeta,
  registryItems,
} from "@/lib/registry";

const locales = ["en", "fr"] as const;
const firstRegistryPageOrder = 4;

const sourceCommands = (item: string) =>
  [item, ...(getHtmlInstallItem(item) ? [`${item}-html`] : [])].map(
    (name) => `bunx shadcn@latest add @krak-stack/${name}`,
  );

const serviceModules = new Map<string, Readonly<Record<string, string>>>([
  [
    "service-events",
    {
      "@/services/events": "@krak-stack/registry/events",
      "@/services/opentelemetry": "@krak-stack/registry/opentelemetry",
    },
  ],
  ["docs", { "@/services/docs": "@krak-stack/registry/docs" }],
  ["clamav", { "@/services/clamav": "@krak-stack/registry/clamav" }],
  ["service-s3", { "@/services/s3": "@krak-stack/registry/service-s3" }],
  [
    "service-health",
    { "@/services/health": "@krak-stack/registry/service-health" },
  ],
  [
    "service-file-extraction",
    {
      "@/services/file-extraction":
        "@krak-stack/registry/service-file-extraction",
      "@/services/s3": "@krak-stack/registry/service-s3",
    },
  ],
  [
    "service-opentelemetry",
    {
      "@/services/opentelemetry": "@krak-stack/registry/opentelemetry",
      "@/services/opentelemetry/api": "@krak-stack/registry/opentelemetry/api",
    },
  ],
]);

const serviceUsage = (code: string, item?: string) => {
  const modules = item && serviceModules.get(item);
  if (!modules) return { usage: code };
  const sourceModules = new Map(
    Object.entries(modules).map(([source, pkg]) => [pkg, source]),
  );
  const rewrite = (resolve: (specifier: string) => string | undefined) =>
    code.replace(
      /(\bfrom\s+)(["'])([^"']+)\2/g,
      (match: string, prefix: string, quote: string, specifier: string) => {
        const path = resolve(specifier);
        return path ? `${prefix}${quote}${path}${quote}` : match;
      },
    );
  return {
    usage: rewrite((specifier) => modules[specifier]),
    sourceUsage: rewrite((specifier) => sourceModules.get(specifier)),
  };
};

const registryUsageFiles = new Map([
  ["docs", "src/services/docs/usage.ts"],
  ["service-health", "src/services/health/usage.ts"],
  ["service-file-extraction", "src/services/file-extraction/usage.ts"],
  ["workflow-layer", "src/services/workflow.usage.ts"],
]);

const existingServiceSetup = (
  body: string,
  options: { item?: string; packageCommand?: string },
) => {
  const example = /^```(tsx?)\r?\n([\s\S]+?)\r?\n```[ \t]*$/m.exec(body);
  if (!example)
    throw new Error(
      `Missing TypeScript usage for ${options.item ?? options.packageCommand}`,
    );
  const packageCommand =
    options.packageCommand ??
    (options.item && packageServices.has(options.item)
      ? "bun add @krak-stack/registry effect@^4.2.0"
      : undefined);
  return {
    serviceSetup: {
      ...(packageCommand && { packageCommand }),
      sourceCommands: options.item ? sourceCommands(options.item) : [],
      ...serviceUsage(example[2].trim(), options.item),
      language: example[1] === "tsx" ? ("tsx" as const) : ("ts" as const),
    },
    // The original heading/prose may still describe more examples or requirements.
    source: body
      .replace(example[0], "")
      .replace(
        /^## (Install|Installation|Usage|Utilisation)[ \t]*$/gm,
        (_, heading: string) => `## ${serviceDetailHeadings[heading]}`,
      ),
  };
};

const serviceDetailHeadings: Readonly<Record<string, string>> = {
  Install: "Installation notes",
  Installation: "Notes d’installation",
  Usage: "Examples",
  Utilisation: "Exemples",
};

const packageServices = new Set([
  "clamav",
  "docs",
  "service-file-extraction",
  "service-health",
  "service-opentelemetry",
  "service-s3",
]);

const ServiceGuide = Schema.Struct({
  ...Guide.fields,
  install: Schema.Struct({
    packages: Schema.NonEmptyArray(Schema.NonEmptyString),
    registryItem: Schema.optional(Schema.NonEmptyString),
  }),
}).annotate({ identifier: "ServiceGuide" });

const loadServiceDescriptions = async (): Promise<DocsPage[]> =>
  Promise.all(
    [
      ...new Bun.Glob("src/services/*/description.{en,fr}.md").scanSync({
        onlyFiles: true,
      }),
      ...new Bun.Glob("packages/*/src/description.{en,fr}.md").scanSync({
        onlyFiles: true,
      }),
    ].map(async (path) => {
      const { metadata, body } = splitMarkdown(
        path,
        await Bun.file(path).text(),
      );
      const { install, ...page } =
        Schema.decodeUnknownSync(ServiceGuide)(metadata);
      if (!path.endsWith(`/description.${page.locale}.md`))
        throw new Error(`${path} does not match locale ${page.locale}`);
      if (install.registryItem && !getRegistryItem(install.registryItem))
        throw new Error(
          `Unknown registry item ${install.registryItem} in ${path}`,
        );
      const marker = "<!-- service-setup -->";
      if (body.split(marker).length !== 2)
        throw new Error(`${path} must contain exactly one ${marker}`);
      const usage = Bun.file(
        path.replace(/description\.[^.]+\.md$/, "usage.ts"),
      );
      const packageCommand = `bun add ${install.packages.join(" ")}`;
      const details = body.replace(marker, "");
      const setup = (await usage.exists())
        ? {
            serviceSetup: {
              packageCommand,
              sourceCommands: install.registryItem
                ? sourceCommands(install.registryItem)
                : [],
              ...serviceUsage(
                (await usage.text()).trim(),
                install.registryItem,
              ),
              language: "ts" as const,
            },
            source: details,
          }
        : existingServiceSetup(details, {
            item: install.registryItem,
            packageCommand,
          });
      return {
        ...page,
        ...setup,
        sourceFile: path,
      };
    }),
  );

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

// These items remain installable; their canonical guides are hand-written.
const supersededRegistryPages = new Set([
  "service-events",
  "service-notification",
  "notification-channel-email-ses",
]);

const sectionByGroup = {
  Components: "components",
  Configuration: "configuration",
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

const registryPages = async (
  reservedOrders: Set<number>,
  registryGuides: ReadonlyArray<DocsPage>,
  configurationExamples: ReadonlyMap<string, string>,
): Promise<DocsPage[]> => {
  let nextOrder = firstRegistryPageOrder;
  const orderedItems = registryItems
    .filter((item) => !supersededRegistryPages.has(item.name))
    .map((item) => {
      while (reservedOrders.has(nextOrder)) nextOrder++;
      return { item, order: nextOrder++ };
    });
  return Promise.all(
    locales.flatMap((locale) =>
      orderedItems.map(async ({ item, order }): Promise<DocsPage> => {
        const meta = getRegistryItemMeta(item);
        const title = item.title ?? item.name;
        const guide = registryGuides.find(
          (page) => page.slug === item.name && page.locale === locale,
        );
        const htmlItem = getHtmlInstallItem(item.name);
        const body =
          guide?.source ?? item.docs ?? `## Overview\n\n${item.description}`;
        const group = getRegistryGroup(item);
        const usageFile = registryUsageFiles.get(item.name);
        const setup = guide?.serviceSetup
          ? { serviceSetup: guide.serviceSetup, source: body }
          : group === "Services"
            ? usageFile
              ? {
                  serviceSetup: {
                    ...(packageServices.has(item.name) && {
                      packageCommand:
                        item.name === "docs"
                          ? "bun add @krak-stack/registry effect@^4.2.0 @effect/platform-node@^4.2.0"
                          : "bun add @krak-stack/registry effect@^4.2.0",
                    }),
                    sourceCommands: sourceCommands(item.name),
                    ...serviceUsage(
                      (await Bun.file(usageFile).text()).trim(),
                      item.name,
                    ),
                    language: "ts" as const,
                  },
                  source: body,
                }
              : existingServiceSetup(body, { item: item.name })
            : { source: withInstallSection(body, item.name) };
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
                : sectionByGroup[group],
          ...dates,
          ...(guide?.sourceFile && { sourceFile: guide.sourceFile }),
          ...setup,
          source: example ? `${setup.source}\n\n${example}` : setup.source,
        };
      }),
    ),
  );
};

export const loadRegistryDocsPages = async () => {
  const [
    contentPages,
    componentDescriptions,
    packageComponents,
    serviceDescriptions,
    configurationExamples,
  ] = await Promise.all([
    loadGuides("src/content/docs"),
    Promise.all([
      loadComponentDescriptions("src/components", "*"),
      loadComponentDescriptions("src/services", "docs/components"),
      loadComponentDescriptions("src/services", "events/client/components/*"),
    ]).then((pages) => pages.flat()),
    loadComponentDescriptions("packages", "*/src/components/*"),
    loadServiceDescriptions(),
    loadConfigurationExamples(),
  ]);
  const registryGuides = [
    ...componentDescriptions,
    ...packageComponents.filter((page) =>
      registryItems.some(({ name }) => name === page.slug),
    ),
    ...contentPages,
    ...serviceDescriptions,
  ];
  const standalonePages = [...packageComponents, ...serviceDescriptions].filter(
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
    ...(await registryPages(
      reservedOrders,
      registryGuides,
      configurationExamples,
    )),
  ];
};
