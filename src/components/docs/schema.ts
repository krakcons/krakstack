import { Schema } from "effect";
import { NavItemSchema } from "@/components/sidebar-layout/schema";

const text = Schema.optional(Schema.String);
export const DocsPageLink = NavItemSchema.mapFields((fields) => ({
  ...fields,
  description: text,
  searchText: text,
})).annotate({ identifier: "DocsPageLink" });

export const DocsLayoutProps = Schema.Struct({
  locale: Schema.String,
  currentPath: Schema.String,
  groups: Schema.Array(
    Schema.Struct({ label: Schema.String, items: Schema.Array(DocsPageLink) }),
  ),
  brand: Schema.Struct({
    href: Schema.String,
    label: Schema.String,
    subtitle: text,
  }),
  repository: Schema.optional(
    Schema.Struct({ href: Schema.String, label: Schema.String }),
  ),
  searchLabel: Schema.String,
  searchEmpty: text,
  skipLabel: Schema.String,
  enableShortcut: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "DocsLayoutProps" });

export const DocsArticleProps = Schema.Struct({
  title: Schema.String,
  description: text,
  tocLabel: Schema.String,
  headings: Schema.Array(
    Schema.Struct({
      id: Schema.String,
      title: Schema.String,
      depth: Schema.Literals([2, 3]),
    }),
  ),
}).annotate({ identifier: "DocsArticleProps" });
