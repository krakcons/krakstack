import { Schema } from "effect";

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

export const DocsLink = Schema.Struct({
  slug: DocsSlug,
  path: Schema.String,
  title: Schema.String,
  description: Schema.String,
  section: Schema.String,
  icon: Schema.optionalKey(Schema.String),
  order: Schema.Number,
}).annotate({ identifier: "DocsLink" });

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

export type DocsLink = typeof DocsLink.Type;

export const DocsPageSchema = Schema.Struct({
  ...DocsMetadata.fields,
  ...DocsLink.fields,
  locale: DocsLocale,
  rawPath: Schema.String,
  html: Schema.String,
  headings: Schema.Array(
    Schema.Struct({
      id: Schema.String,
      title: Schema.String,
      depth: Schema.Literals([2, 3]),
    }),
  ),
  codeBlocks: Schema.Array(
    Schema.Struct({ code: Schema.String, language: Schema.String }),
  ),
}).annotate({ identifier: "DocsPage" });

export const DocsDocumentSchema = Schema.Struct({
  page: Schema.optional(DocsPageSchema),
  links: Schema.Array(DocsLink),
  redirectTo: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DocsDocument" });
