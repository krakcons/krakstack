import { Effect, FileSystem, Path, Schema } from "effect";
import type { PlatformError } from "effect/PlatformError";

import { splitMarkdown } from "./markdown.server";
import {
  DocsGuide,
  DocsItemPlatforms,
  DocsLocale,
  DocsMetadata,
  DocsRegistryManifest,
  DocsSourceRegistryItem,
} from "./schema";
import type { MarkdownInstallationMethod } from "@/components/markdown/schema";
import { escapeHtml } from "@/components/markdown/server";

export type DocsItemPage = typeof DocsGuide.Type & {
  source: string;
  sourceFile?: string;
  appendix?: string;
};

export const readDocsItem = Effect.fnUntraced(function* (path: string) {
  const fs = yield* FileSystem.FileSystem;
  const text = yield* fs.readFileString(path);
  if (/^\uFEFF?---\r?\n/.test(text))
    throw new Error(`Move frontmatter from ${path} to registry-item.json`);
  const { basename, dirname, join } = yield* Path.Path;
  const match = /^(.*)description\.(en|fr)\.md$/.exec(basename(path));
  if (!match) throw new Error(`Unknown description filename: ${path}`);
  const prefix = match[1] ?? "";
  const locale = yield* Schema.decodeUnknownEffect(DocsLocale)(match[2]);
  const dir = dirname(path);
  const filename = `${prefix}registry-item.json`;
  const itemPath = yield* firstExisting([
    join(dir, filename),
    join(dir, "react", filename),
    join(dir, "html", filename),
    join(dir, "components", "react", filename),
    join(dir, "components", "html", filename),
  ]);
  if (!itemPath) throw new Error(`Missing ${filename} for ${path}`);
  const { name, meta } = yield* Schema.decodeEffect(
    Schema.fromJsonString(DocsSourceRegistryItem),
  )(yield* fs.readFileString(itemPath));
  return {
    ...meta,
    slug: meta.slug ?? name,
    locale,
    title: meta.title[locale],
    description: meta.description[locale],
    source: text.replace(/^\s*# [^\r\n]+(?:(?:\r?\n)+|$)/, ""),
    sourceFile: path,
  };
});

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

const firstExisting = Effect.fnUntraced(function* (paths: readonly string[]) {
  const fs = yield* FileSystem.FileSystem;
  for (const path of paths) {
    if (yield* isFile(fs, path)) return path;
  }
});

const isFile = (fs: FileSystem.FileSystem, path: string) =>
  fs.stat(path).pipe(
    Effect.map(({ type }) => type === "File"),
    Effect.catchIf(
      (error) => error.reason._tag === "NotFound",
      () => Effect.succeed(false),
    ),
  );

export const readDocsExampleFiles = Effect.fnUntraced(function* (
  directory: string,
  platform: string,
  prefix = "",
) {
  const { join } = yield* Path.Path;
  const find = (kind: "preview" | "usage") =>
    firstExisting([
      join(directory, platform, `${prefix}${kind}.tsx`),
      join(directory, platform, `${prefix}${kind}.ts`),
      // Keep reading the flat layout used by existing registries.
      join(directory, `${prefix}${platform}.${kind}.tsx`),
      join(directory, `${prefix}${platform}.${kind}.ts`),
    ]);
  const [previewFile, usageFile] = yield* Effect.all(
    [find("preview"), find("usage")],
    { concurrency: 2 },
  );
  return {
    ...(previewFile && { previewFile }),
    ...(usageFile && { usageFile }),
  };
});

export const loadDocsItems = Effect.fnUntraced(function* ({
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
}) {
  const fs = yield* FileSystem.FileSystem;
  const { basename, dirname, join } = yield* Path.Path;
  const configured = Schema.decodeUnknownSync(DocsItemPlatforms)(platforms);
  const manifest = registry
    ? Schema.decodeSync(Schema.fromJsonString(DocsRegistryManifest))(
        yield* fs.readFileString(registry.path),
      )
    : undefined;
  const items = new Map(manifest?.items.map((item) => [item.name, item]));
  const match = `${pattern}/{description,*.description}.{en,fr}.md`;
  const paths = yield* fs.glob([match, `!${match}/`], { root: itemsDir });
  return yield* Effect.forEach(
    paths.sort(),
    Effect.fnUntraced(function* (
      file: string,
    ): Effect.fn.Return<
      DocsItemPage,
      PlatformError | Schema.SchemaError,
      FileSystem.FileSystem | Path.Path
    > {
      const path = join(itemsDir, file);
      const { install, ...page } = yield* readDocsItem(path);
      const suffix = `description.${page.locale}.md`;
      if (!path.endsWith(suffix))
        throw new Error(`${path} does not match locale ${page.locale}`);

      const base = path.slice(0, -suffix.length);
      const prefix = basename(path).slice(0, -suffix.length);
      const name = install?.registryItem ?? page.slug;
      if (registry && install?.registryItem && !items.has(name))
        throw new Error(`Unknown registry item ${name} in ${path}`);
      const sourceInstall = (item: string) =>
        registry && items.has(item)
          ? docsRegistryCommand(registry.namespace, item)
          : undefined;
      const examples = (yield* Effect.forEach(
        configured,
        Effect.fnUntraced(function* ({
          name: label,
          value,
          registrySuffix = `-${value}`,
        }) {
          const { previewFile, usageFile } = yield* readDocsExampleFiles(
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
        }),
        { concurrency: 2 },
      )).filter((example) => example !== undefined);
      const packages =
        install?.packages ??
        (packageName && !install ? [packageName] : undefined);
      const packageCommand = packages && `bun add ${packages.join(" ")}`;
      const sharedUsage = `${base}usage.ts`;
      if (install && (yield* isFile(fs, sharedUsage))) {
        return {
          ...page,
          source: page.source.replace("<!-- service-setup -->", ""),
          serviceSetup: {
            ...(packageCommand && { packageCommand }),
            sourceCommands: [
              ...new Set(
                [
                  sourceInstall(
                    items.has(`${name}-react`) ? `${name}-react` : name,
                  ),
                  ...examples.map(({ sourceCommand }) => sourceCommand),
                ].filter((command) => command !== undefined),
              ),
            ],
            ...docsInstallUsage(
              (yield* fs.readFileString(sharedUsage)).trim(),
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
    { concurrency: 8 },
  );
});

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
  const panels = tabs.map(({ markdown, ...attributes }) => {
    const props = Object.entries(attributes)
      .filter(([, value]) => value !== undefined)
      .map(([name, value]) => `${name}="${escapeHtml(value)}"`)
      .join(" ");
    return `:::Tab{${props}}\n${markdown}\n:::`;
  });
  return `::::Tabs\n${panels.join("\n\n")}\n::::`;
};

export const platformDependenciesMarkdown = (
  platforms: readonly {
    name: string;
    value: string;
    markdown: string;
  }[],
) => {
  const first = platforms[0]?.markdown ?? "";
  return platforms.every(({ markdown }) => markdown === first)
    ? first
    : tabsMarkdown(
        platforms.map(({ name, value, markdown }) => ({
          label: name,
          platform: value,
          markdown,
        })),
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

const setupMarkdown = Effect.fnUntraced(function* ({
  locale,
  itemExamples,
  serviceSetup,
}: DocsItemPage) {
  const fs = yield* FileSystem.FileSystem;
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
  const examples = yield* Effect.forEach(
    platforms,
    Effect.fnUntraced(function* (platform) {
      if (!platform.usageFile) return undefined;
      return {
        label: platform.name,
        platform: platform.value,
        markdown: fence(
          platform.usageFile.endsWith(".tsx") ? "tsx" : "ts",
          (yield* fs.readFileString(platform.usageFile)).trimEnd(),
        ),
      };
    }),
  );
  const dependencies = platformDependenciesMarkdown(
    platforms.map(({ name, value, dependencies }) => ({
      name,
      value,
      markdown: (dependencies ?? [])
        .map((dependency) => `- \`${dependency}\``)
        .join("\n"),
    })),
  );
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
    usage: tabsMarkdown(examples.filter((example) => example !== undefined)),
    dependencies,
  };
});

/** Publish only the generated subtree; handwritten docs remain host-owned. */
export const writeDocsItems = Effect.fnUntraced(function* (
  contentDir: string,
  pages: readonly DocsItemPage[],
  { includeSetup = true }: { includeSetup?: boolean } = {},
) {
  const fs = yield* FileSystem.FileSystem;
  const { dirname, join } = yield* Path.Path;
  yield* fs.makeDirectory(contentDir, { recursive: true });
  const handwritten = new Map<string, string>();
  const validateMetadata = Schema.decodeUnknownSync(DocsMetadata);
  for (const entry of yield* fs.glob(["{en,fr}/**/*.md", "!{en,fr}/**/*.md/"], {
    root: contentDir,
  })) {
    const file = join(contentDir, entry);
    const { metadata } = splitMarkdown(file, yield* fs.readFileString(file));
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

  const staging = yield* fs.makeTempDirectoryScoped({
    directory: contentDir,
    prefix: ".docs-items-",
  });
  const output = join(contentDir, "_registry");
  for (const page of pages) {
    const { locale, slug, sourceFile, source, appendix, ...metadata } = page;
    const setup = includeSetup ? yield* setupMarkdown(page) : {};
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
    yield* fs.makeDirectory(dirname(file), { recursive: true });
    yield* fs.writeFileString(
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
  yield* fs.remove(output, { recursive: true, force: true });
  yield* fs.rename(staging, output);
}, Effect.scoped);
