import { Schema } from "effect";
import {
  MarkdownCodeBlock,
  MarkdownDocument,
} from "../../components/markdown/schema";

export const DocsLocale = Schema.Literals(["en", "fr"]).annotate({
  description: "Language of the documentation to read.",
});
export const DocsSlug = Schema.String.check(
  Schema.isPattern(/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/),
);
export const DocsRequest = Schema.Struct({
  locale: DocsLocale,
  slug: Schema.optionalKey(
    Schema.String.annotate({
      description:
        "Article slug, which may contain slashes. Omit to fetch the introduction.",
    }),
  ),
}).annotate({ identifier: "DocsRequest" });

export const DocsSearchArgs = Schema.Struct({
  locale: DocsLocale,
  q: Schema.NonEmptyString.check(Schema.isMaxLength(200)).annotate({
    description: "Search terms, up to 200 characters.",
  }),
}).annotate({ identifier: "DocsSearchArgs" });

export const DocsLink = Schema.Struct({
  slug: DocsSlug,
  path: Schema.String,
  title: Schema.String,
  description: Schema.String,
  section: Schema.String,
  icon: Schema.optionalKey(Schema.String),
  order: Schema.Number,
  createdAt: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DocsLink" });

export const DocsSearchIndexSchema = Schema.Array(
  Schema.Struct({
    link: DocsLink,
    title: Schema.String,
    text: Schema.String,
  }),
).annotate({ identifier: "DocsSearchIndex" });

export const DocsItemPlatform = Schema.Struct({
  name: Schema.NonEmptyString,
  value: Schema.String.check(Schema.isPattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)),
  registrySuffix: Schema.optionalKey(
    Schema.String.check(Schema.isPattern(/^(?:-[a-z0-9]+)*$/)),
  ),
}).annotate({ identifier: "DocsItemPlatform" });

export const DocsItemPlatforms = Schema.Array(DocsItemPlatform)
  .check(
    Schema.makeFilter((platforms) =>
      new Set(platforms.map(({ value }) => value)).size === platforms.length
        ? undefined
        : "Platform values must be unique",
    ),
  )
  .annotate({ identifier: "DocsItemPlatforms" });

const DocsItemExample = Schema.Struct({
  name: DocsItemPlatform.fields.name,
  value: DocsItemPlatform.fields.value,
  previewFile: Schema.optionalKey(Schema.String),
  usageFile: Schema.optionalKey(Schema.String),
  sourceCommand: Schema.optionalKey(Schema.String),
  packageCommand: Schema.optionalKey(Schema.String),
  packagePath: Schema.optionalKey(Schema.String),
  dependencies: Schema.optionalKey(Schema.Array(Schema.String)),
}).annotate({ identifier: "DocsItemExample" });

export const DocsItemExamples = Schema.Struct({
  platforms: Schema.Array(DocsItemExample),
  packageCommand: Schema.optionalKey(Schema.String),
  packageStylesheet: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DocsItemExamples" });

export const DocsMetadata = Schema.Struct({
  title: Schema.NonEmptyString,
  description: Schema.String,
  section: Schema.NonEmptyString,
  order: Schema.Int.check(Schema.isGreaterThan(0)),
  icon: Schema.optionalKey(Schema.String),
  updatedAt: Schema.optionalKey(Schema.String),
  createdAt: Schema.optionalKey(Schema.String),
  legacySlugs: Schema.optionalKey(Schema.Array(DocsSlug)),
  editSource: Schema.optionalKey(Schema.String),
  itemExamples: Schema.optionalKey(DocsItemExamples),
  serviceSetup: Schema.optionalKey(
    Schema.Struct({
      packageCommand: Schema.optionalKey(Schema.String),
      sourceCommands: Schema.Array(Schema.String),
      usage: Schema.NonEmptyString,
      sourceUsage: Schema.optionalKey(Schema.NonEmptyString),
      language: Schema.Literals(["ts", "tsx"]),
    }).annotate({ identifier: "DocsServiceSetup" }),
  ),
}).annotate({ identifier: "DocsMetadata" });

export const DocsGuide = Schema.Struct({
  ...DocsMetadata.fields,
  slug: DocsSlug,
  locale: DocsLocale,
}).annotate({ identifier: "DocsGuide" });

export const DocsItemInstall = Schema.Struct({
  packages: Schema.optionalKey(Schema.NonEmptyArray(Schema.NonEmptyString)),
  registryItem: Schema.optionalKey(Schema.NonEmptyString),
  imports: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.NonEmptyString),
  ),
})
  .pipe(
    Schema.check(
      Schema.makeFilter(({ packages, registryItem }) =>
        packages || registryItem
          ? undefined
          : "Expected packages or a registry item",
      ),
    ),
  )
  .annotate({ identifier: "DocsItemInstall" });

const DocsLocalizedText = Schema.Struct({
  en: Schema.NonEmptyString,
  fr: Schema.NonEmptyString,
}).annotate({ identifier: "DocsLocalizedText" });

export const DocsSourceRegistryItem = Schema.Struct({
  name: DocsSlug,
  meta: Schema.Struct({
    slug: Schema.optionalKey(DocsSlug),
    createdAt: DocsMetadata.fields.createdAt,
    updatedAt: DocsMetadata.fields.updatedAt,
    title: DocsLocalizedText,
    description: DocsLocalizedText,
    section: DocsMetadata.fields.section,
    order: DocsMetadata.fields.order,
    icon: DocsMetadata.fields.icon,
    legacySlugs: DocsMetadata.fields.legacySlugs,
    editSource: DocsMetadata.fields.editSource,
    install: Schema.optionalKey(DocsItemInstall),
  }),
}).annotate({ identifier: "DocsSourceRegistryItem" });

export const DocsRegistryManifest = Schema.Struct({
  items: Schema.Array(
    Schema.Struct({
      name: Schema.NonEmptyString,
      dependencies: Schema.optionalKey(Schema.Array(Schema.String)),
      devDependencies: Schema.optionalKey(Schema.Array(Schema.String)),
      registryDependencies: Schema.optionalKey(Schema.Array(Schema.String)),
    }).annotate({
      identifier: "DocsRegistryItem",
    }),
  ),
}).annotate({ identifier: "DocsRegistryManifest" });

export type DocsLink = typeof DocsLink.Type;

export const DocsPageSchema = Schema.Struct({
  ...DocsMetadata.fields,
  ...DocsLink.fields,
  locale: DocsLocale,
  rawPath: Schema.String,
  html: Schema.String,
  document: MarkdownDocument,
  headings: Schema.Array(
    Schema.Struct({
      id: Schema.String,
      title: Schema.String,
      depth: Schema.Literals([2, 3]),
    }),
  ),
  codeBlocks: Schema.Array(MarkdownCodeBlock),
}).annotate({ identifier: "DocsPage" });

export const DocsDocumentSchema = Schema.Struct({
  page: Schema.optional(DocsPageSchema),
  links: Schema.Array(DocsLink),
  redirectTo: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DocsDocument" });
