import { Schema } from "effect";
import { NavItemSchema } from "../../../components/sidebar-layout/schema";
import { DocsLocale } from "../schema";

const text = Schema.optional(Schema.String);
export const DocsMessages = Schema.Struct({
  toc: text,
  loading: text,
  notFound: text,
  search: text,
  searchEmpty: text,
  skip: text,
  source: text,
  pageNavigation: text,
  previous: text,
  next: text,
  sections: Schema.optional(Schema.Record(Schema.String, Schema.String)),
}).annotate({ identifier: "DocsMessages" });

export const DocsPropsSchema = Schema.Struct({
  slug: Schema.optional(Schema.String),
  locale: Schema.optional(DocsLocale),
  messages: Schema.optional(DocsMessages),
}).annotate({ identifier: "DocsProps" });
export type DocsProps = typeof DocsPropsSchema.Type;

export const DocsPageLink = NavItemSchema.mapFields((fields) => ({
  ...fields,
  description: text,
  searchText: text,
})).annotate({ identifier: "DocsPageLink" });

export const DocsLayoutProps = Schema.Struct({
  locale: DocsLocale,
  remoteSearch: Schema.optional(Schema.Boolean),
  currentPath: Schema.String,
  groups: Schema.Array(
    Schema.Struct({ label: Schema.String, items: Schema.Array(DocsPageLink) }),
  ),
  // Child page path → parent page path, before localization.
  sidebarParents: Schema.optional(
    Schema.Record(Schema.String, Schema.String).annotate({
      identifier: "DocsSidebarParents",
    }),
  ),
  brand: Schema.Struct({
    href: Schema.String,
    label: Schema.String,
    subtitle: text,
    imageSrc: text,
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
