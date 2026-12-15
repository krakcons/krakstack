import { mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { Schema } from "effect";

import { formatPlatformDependencies } from "./dependency-markdown";
import { splitMarkdown } from "./markdown.server";
import {
  DocsGuide,
  DocsItemFrontmatter,
  DocsItemPlatforms,
  DocsMetadata,
  DocsRegistryManifest,
} from "./schema";
import type { MarkdownInstallationMethod } from "@/components/markdown/schema";

export type DocsItemPage = typeof DocsGuide.Type & {
  source: string;
  sourceFile?: string;
  appendix?: string;
};

export const readDocsItem = async (path: string) => {
  const { metadata, body } = splitMarkdown(path, await Bun.file(path).text());
  return {
    ...Schema.decodeUnknownSync(DocsItemFrontmatter)(metadata),
    source: body,
    sourceFile: path,
  };
};

export const docsRegistryCommand = (namespace: string, name: string) =>
  `bunx shadcn@latest add ${namespace}/${name}`;

export const docsInstallUsage = (
  code: string,
  imports?: Readonly<Record<string, string>>,
) => {
  if (!imports) return { usage: code };
  const sourceToPackage = new Map(Object.entries(imports));
  const packageToSource = new Map(
    [...sourceToPackage].map(([source, pkg]) => [pkg, source]),
  );
  const rewrite = (aliases: ReadonlyMap<string, string>) =>
    code.replace(
      /(\bfrom\s+)(["'])([^"']+)\2/g,
      (match: string, prefix: string, quote: string, specifier: string) => {
        const path = aliases.get(specifier);
        return path ? `${prefix}${quote}${path}${quote}` : match;
      },
    );
  return {
    usage: rewrite(sourceToPackage),
    sourceUsage: rewrite(packageToSource),
  };
};

const firstExisting = async (paths: readonly string[]) => {
  for (const path of paths) {
    if (await Bun.file(path).exists()) return path;
  }
};

export const readDocsExampleFiles = async (
  directory: string,
  platform: string,
  prefix = "",
) => {
  const find = (kind: "preview" | "usage") =>
    firstExisting([
      join(directory, platform, `${prefix}${kind}.tsx`),
      join(directory, platform, `${prefix}${kind}.ts`),
      // Keep reading the flat layout used by existing registries.
      join(directory, `${prefix}${platform}.${kind}.tsx`),
      join(directory, `${prefix}${platform}.${kind}.ts`),
    ]);
  const [previewFile, usageFile] = await Promise.all([
    find("preview"),
    find("usage"),
  ]);
  return {
    ...(previewFile && { previewFile }),
    ...(usageFile && { usageFile }),
  };
};

export const loadDocsItems = async ({
  itemsDir,
  pattern = "**",
  packageName,
  platforms = [],
  registry,
}: {
  itemsDir: string;
  pattern?: string;
  packageName?: string;
  platforms?: typeof DocsItemPlatforms.Type;
  registry?: { path: string; namespace: string };
}): Promise<DocsItemPage[]> => {
  const configured = Schema.decodeUnknownSync(DocsItemPlatforms)(platforms);
  const manifest = registry
    ? Schema.decodeSync(Schema.fromJsonString(DocsRegistryManifest))(
        await Bun.file(registry.path).text(),
      )
    : undefined;
  const items = new Map(manifest?.items.map((item) => [item.name, item]));
  const paths = await Array.fromAsync(
    new Bun.Glob(`${pattern}/{description,*.description}.{en,fr}.md`).scan({
      cwd: itemsDir,
      onlyFiles: true,
    }),
  );
  return Promise.all(
    paths.sort().map(async (file) => {
      const path = join(itemsDir, file);
      const { install, ...page } = await readDocsItem(path);
      const suffix = `description.${page.locale}.md`;
      if (!path.endsWith(suffix))
        throw new Error(`${path} does not match locale ${page.locale}`);

      const base = path.slice(0, -suffix.length);
      const prefix = basename(path).slice(0, -suffix.length);
      const name = install?.registryItem ?? page.slug;
      if (install?.registryItem && !items.has(name))
        throw new Error(`Unknown registry item ${name} in ${path}`);
      const sourceInstall = (item: string) =>
        registry && items.has(item)
          ? docsRegistryCommand(registry.namespace, item)
          : undefined;
      const examples = (
        await Promise.all(
          configured.map(
            async ({ name: label, value, registrySuffix = `-${value}` }) => {
              const { previewFile, usageFile } = await readDocsExampleFiles(
                dirname(path),
                value,
                prefix,
              );
              const sourceCommand = sourceInstall(`${name}${registrySuffix}`);
              const item = items.get(`${name}${registrySuffix}`);
              const dependencies = [
                ...new Set([
                  ...(item?.dependencies ?? []),
                  ...(item?.devDependencies ?? []),
                  ...(item?.registryDependencies ?? []),
                ]),
              ];
              if (!previewFile && !usageFile && !sourceCommand) return;
              return {
                name: label,
                value,
                ...(previewFile && { previewFile }),
                ...(usageFile && { usageFile }),
                ...(sourceCommand && { sourceCommand }),
                ...(dependencies.length > 0 && { dependencies }),
              };
            },
          ),
        )
      ).filter((example) => example !== undefined);
      const packages =
        install?.packages ??
        (packageName && !install ? [packageName] : undefined);
      const packageCommand = packages && `bun add ${packages.join(" ")}`;
      const sharedUsage = install && Bun.file(`${base}usage.ts`);
      if (sharedUsage && (await sharedUsage.exists())) {
        return {
          ...page,
          source: page.source.replace("<!-- service-setup -->", ""),
          serviceSetup: {
            ...(packageCommand && { packageCommand }),
            sourceCommands: [
              ...new Set(
                [
                  sourceInstall(name),
                  ...examples.map(({ sourceCommand }) => sourceCommand),
                ].filter((command) => command !== undefined),
              ),
            ],
            ...docsInstallUsage(
              (await sharedUsage.text()).trim(),
              install.imports,
            ),
            language: "ts",
          },
        };
      }
      return {
        ...page,
        ...((examples.length > 0 || packageCommand) && {
          itemExamples: {
            platforms: examples,
            ...(packageCommand && { packageCommand }),
          },
        }),
      };
    }),
  );
};

const fence = (language: string, content: string) => {
  const ticks = "`".repeat(
    Math.max(
      3,
      ...Array.from(content.matchAll(/`+/g), ([run]) => run.length + 1),
    ),
  );
  return `${ticks}${language}\n${content}\n${ticks}`;
};

const tabsMarkdown = (
  tabs: readonly {
    label: string;
    markdown: string;
    preview?: string;
    platform?: string;
    platformLabel?: string;
    installation?: typeof MarkdownInstallationMethod.Type;
  }[],
) => {
  if (tabs.length <= 1 && !tabs[0]?.preview) return tabs[0]?.markdown ?? "";
  return fence(
    "tabs",
    tabs
      .map(
        ({ label, markdown, ...attributes }) =>
          `- label: ${JSON.stringify(label)}\n${Object.entries(attributes)
            .map(([key, value]) => `  ${key}: ${JSON.stringify(value)}\n`)
            .join("")}  markdown: |\n${markdown
            .split("\n")
            .map((line) => `    ${line}`)
            .join("\n")}`,
      )
      .join("\n"),
  );
};

const labels = {
  en: {
    preview: "Preview",
    install: "Installation",
    usage: "Usage",
    package: "Package",
    source: "Command",
    description: "Description",
    dependencies: "Dependencies",
  },
  fr: {
    preview: "Aperçu",
    install: "Installation",
    usage: "Utilisation",
    package: "Paquet",
    source: "Commande",
    description: "Description",
    dependencies: "Dépendances",
  },
};

const setupMarkdown = async ({
  locale,
  itemExamples,
  serviceSetup,
}: DocsItemPage) => {
  const copy = labels[locale];
  if (serviceSetup) {
    const { packageCommand, sourceCommands, usage, sourceUsage, language } =
      serviceSetup;
    return {
      installation: tabsMarkdown([
        ...(packageCommand
          ? [
              {
                label: copy.package,
                installation: "package",
                markdown: fence("sh", packageCommand),
              } as const,
            ]
          : []),
        ...(sourceCommands.length
          ? [
              {
                label: copy.source,
                installation: "command" as const,
                markdown: sourceCommands
                  .map((command) => fence("sh", command))
                  .join("\n\n"),
              },
            ]
          : []),
      ]),
      usage:
        packageCommand && sourceUsage && sourceUsage !== usage
          ? tabsMarkdown([
              {
                label: copy.package,
                installation: "package",
                markdown: fence(language, usage),
              },
              {
                label: copy.source,
                installation: "command",
                markdown: fence(language, sourceUsage),
              },
            ])
          : fence(language, packageCommand ? usage : (sourceUsage ?? usage)),
    };
  }
  if (!itemExamples) return {};
  const { platforms, packageCommand, packageStylesheet } = itemExamples;
  const previews = platforms.filter(({ previewFile }) => previewFile);
  if (platforms.length === 0)
    return { installation: packageCommand ? fence("sh", packageCommand) : "" };
  const installation = platforms.flatMap((platform) => {
    const npm = platform.packageCommand ?? packageCommand;
    const scope =
      platforms.length > 1
        ? { platform: platform.value, platformLabel: platform.name }
        : {};
    return [
      ...(npm
        ? [
            {
              ...scope,
              label: copy.package,
              installation: "package" as const,
              markdown: [
                fence("sh", npm),
                ...(platform.packagePath
                  ? [fence("text", platform.packagePath)]
                  : []),
                ...(packageStylesheet
                  ? [fence("css", `@import "${packageStylesheet}";`)]
                  : []),
              ].join("\n\n"),
            },
          ]
        : []),
      ...(platform.sourceCommand
        ? [
            {
              ...scope,
              label: copy.source,
              installation: "command" as const,
              markdown: fence("sh", platform.sourceCommand),
            },
          ]
        : []),
    ];
  });
  const examples = await Promise.all(
    platforms
      .filter(({ usageFile }) => usageFile !== undefined)
      .map(async (platform) => ({
        label: platform.name,
        platform: platform.value,
        markdown: fence(
          platform.usageFile?.endsWith(".tsx") ? "tsx" : "ts",
          (await Bun.file(platform.usageFile!).text()).trimEnd(),
        ),
      })),
  );
  const dependencies = formatPlatformDependencies(
    platforms,
    (dependency) => `\`${dependency}\``,
  )
    .map((dependency) => `- ${dependency}`)
    .join("\n");
  return {
    preview:
      previews.length > 0
        ? tabsMarkdown(
            previews.map(({ name, value }) => ({
              label: name,
              preview: value,
              markdown: "",
            })),
          )
        : undefined,
    installation: tabsMarkdown(installation),
    usage: tabsMarkdown(examples),
    dependencies,
  };
};

/** Publish only the generated subtree; handwritten docs remain host-owned. */
export const writeDocsItems = async (
  contentDir: string,
  pages: readonly DocsItemPage[],
  { includeSetup = true }: { includeSetup?: boolean } = {},
) => {
  await mkdir(contentDir, { recursive: true });
  const handwritten = new Map<string, string>();
  const validateMetadata = Schema.decodeUnknownSync(DocsMetadata);
  for await (const entry of new Bun.Glob("{en,fr}/**/*.md").scan({
    cwd: contentDir,
    onlyFiles: true,
  })) {
    const file = join(contentDir, entry);
    const { metadata } = splitMarkdown(file, await Bun.file(file).text());
    const { legacySlugs } = validateMetadata(metadata);
    handwritten.set(entry.slice(0, -3), file);
    for (const alias of legacySlugs ?? [])
      handwritten.set(`${entry.slice(0, 2)}/${alias}`, file);
  }
  const routes = new Set<string>();
  const validate = Schema.decodeUnknownSync(DocsGuide);
  for (const page of pages) {
    const { locale, slug, legacySlugs } = validate(page);
    for (const route of [slug, ...(legacySlugs ?? [])]) {
      const key = `${locale}/${route}`;
      if (routes.has(key)) throw new Error(`Duplicate docs route ${key}`);
      routes.add(key);
      const existing = handwritten.get(key);
      if (existing)
        throw new Error(
          `Generated docs route ${key} collides with hand-written docs: ${existing}`,
        );
    }
  }

  const staging = await mkdtemp(join(contentDir, ".docs-items-"));
  const output = join(contentDir, "_registry");
  try {
    for (const page of pages) {
      const { locale, slug, sourceFile, source, appendix, ...metadata } = page;
      const setup = includeSetup ? await setupMarkdown(page) : {};
      const copy = labels[locale];
      const section = (title: string, body?: string) =>
        body ? `## ${title}\n\n${body}` : "";
      const dependencyHeading = `## ${copy.dependencies}`;
      const dependencies = appendix?.startsWith(`${dependencyHeading}\n\n`)
        ? appendix.slice(dependencyHeading.length).trim()
        : setup.dependencies;
      const file = join(staging, locale, `${slug}.md`);
      const frontmatter = Object.entries({
        ...metadata,
        editSource: sourceFile ?? metadata.editSource,
      })
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
        .join("\n");
      await mkdir(dirname(file), { recursive: true });
      await Bun.write(
        file,
        `---\n${frontmatter}\n---\n\n# ${metadata.title}\n\n${[
          section(copy.preview, setup.preview),
          section(copy.install, setup.installation),
          section(copy.usage, setup.usage),
          includeSetup && !/^## Description\s/m.test(source)
            ? section(copy.description, source.trim())
            : source.trim(),
          section(copy.dependencies, dependencies),
          ...(appendix && !appendix.startsWith(`${dependencyHeading}\n\n`)
            ? [appendix]
            : []),
        ]
          .filter(Boolean)
          .join("\n\n")}\n`,
      );
    }
    await rm(output, { recursive: true, force: true });
    await rename(staging, output);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
};
