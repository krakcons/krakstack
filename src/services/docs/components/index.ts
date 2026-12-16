import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { AsyncResult } from "effect/reactivity";
import { DocsSearch, DocsSearchIndex } from "../client";
import {
  DocsLocale,
  type DocsLink,
  type DocsSearchIndexSchema,
} from "../schema";
import {
  matchesDocsSearch,
  normalizeDocsSearch,
  rankDocsSearch,
} from "../search";
import type { DocsLayoutProps } from "./schema";

export { matchesDocsSearch, normalizeDocsSearch } from "../search";

export type DocsHref = (path: string, locale: typeof DocsLocale.Type) => string;
export const defaultDocsHref: DocsHref = (path) => path;

export const isDocsDocumentLoading = <A, E>(
  result: AsyncResult.AsyncResult<A, E> | undefined,
  page: { readonly slug: string; readonly locale: string } | undefined,
  locale: typeof DocsLocale.Type,
  slug: string | undefined,
) =>
  !result ||
  AsyncResult.isInitial(result) ||
  (AsyncResult.isWaiting(result) &&
    (page?.slug !== (slug || "introduction") || page.locale !== locale));

export const docsGroups = (
  links: readonly DocsLink[],
  href: (path: string) => string,
  labels?: Readonly<Record<string, string>>,
) =>
  Array.from(new Set(links.map(({ section }) => section)), (section) => ({
    label: labels?.[section] ?? section,
    items: links
      .filter((link) => link.section === section)
      .map((link) => ({
        label: link.title,
        href: href(link.path),
        description: link.description,
        exact: true,
      })),
  }));

/** Move related links into the sidebar only; search and page neighbors stay flat. */
export const docsSidebarGroups = <
  Item extends {
    href: string;
    label: string;
    badge?: string | undefined;
    external?: boolean | undefined;
  },
>(
  groups: readonly { label: string; items: readonly Item[] }[],
  parents: Readonly<Record<string, string>> = {},
  href: (path: string) => string = (path) => path,
) => {
  const parentPaths = new Map(
    Object.entries(parents).map(([child, parent]) => [
      href(child),
      href(parent),
    ]),
  );
  const pages = groups.flatMap(({ items }) =>
    items.filter((item) => !item.external),
  );
  const roots = new Set(
    pages.map(({ href }) => href).filter((path) => !parentPaths.has(path)),
  );
  const children = new Map<
    string,
    { href: string; label: string; badge?: string }[]
  >();
  const nested = new Set<string>();
  for (const page of pages) {
    const parent = parentPaths.get(page.href);
    // Only nest under a visible root; otherwise keep the link at the top level.
    if (!parent || !roots.has(parent)) continue;
    const siblings = children.get(parent) ?? [];
    siblings.push({
      href: page.href,
      label: page.label,
      ...(page.badge === undefined ? {} : { badge: page.badge }),
    });
    children.set(parent, siblings);
    nested.add(page.href);
  }
  return groups
    .map(({ label, items }) => ({
      label,
      items: items
        .filter((item) => item.external || !nested.has(item.href))
        .map((item) => {
          const subitems = item.external ? undefined : children.get(item.href);
          return { ...item, children: subitems };
        }),
    }))
    .filter(({ items }) => items.length > 0);
};

export const docsPageNeighbors = (
  groups: typeof DocsLayoutProps.Type.groups,
  currentPath: string,
) => {
  const pages = groups.flatMap(({ items }) =>
    items.filter(({ external }) => !external),
  );
  const index = pages.findIndex(({ href }) => href === currentPath);
  return index < 0
    ? {}
    : { previous: pages[index - 1], next: pages[index + 1] };
};

export const docsDefaultMessages = {
  en: {
    toc: "On this page",
    loading: "Loading documentation…",
    notFound: "Documentation page not found",
    search: "Search documentation",
    searchEmpty: "No results found.",
    skip: "Skip to content",
    source: "View Markdown",
    pageNavigation: "Documentation pages",
    previous: "Previous",
    next: "Next",
  },
  fr: {
    toc: "Sur cette page",
    loading: "Chargement de la documentation…",
    notFound: "Page de documentation introuvable",
    search: "Rechercher dans la documentation",
    searchEmpty: "Aucun résultat.",
    skip: "Aller au contenu",
    source: "Voir le Markdown",
    pageNavigation: "Pages de documentation",
    previous: "Précédent",
    next: "Suivant",
  },
};

const itemSearchText = (
  item: (typeof DocsLayoutProps.Type.groups)[number]["items"][number],
) =>
  item.searchText ??
  normalizeDocsSearch(`${item.label} ${item.description ?? ""}`);

export const docsSearchGroups = (
  groups: typeof DocsLayoutProps.Type.groups,
  query: string,
) => {
  const matches = matchesDocsSearch(query);
  return groups.map(({ label, items }) => ({
    heading: label,
    items: items
      .filter((item) => !item.external && matches(itemSearchText(item)))
      .map(({ href, label, description }) => ({
        id: href,
        label,
        description,
      })),
  }));
};

export const DocsMessage = UiSchema.TaggedEnum({
  Opened: {},
  QueryChanged: { query: Schema.String },
  Closed: {},
  Selected: { href: Schema.String },
}).annotate({ identifier: "DocsLayoutMessage" });

export const DocsEvents = UiSchema.TaggedEnum({
  Selected: { href: Schema.String },
}).annotate({ identifier: "DocsEvents" });

const DocsSearchModel = Schema.Struct({
  query: Schema.String,
  open: Schema.Boolean,
}).annotate({ identifier: "DocsSearchModel" });
type SearchProps = {
  locale: typeof DocsLocale.Type;
  remoteSearch?: boolean | undefined;
};
type IndexResult = AsyncResult.AsyncResult<
  typeof DocsSearchIndexSchema.Type,
  unknown
>;
type FallbackResult = AsyncResult.AsyncResult<readonly DocsLink[], unknown>;

export const docsOptions = {
  name: "DocsLayout",
  props: Schema.Struct({
    locale: DocsLocale,
    remoteSearch: Schema.optional(Schema.Boolean),
  }),
  model: DocsSearchModel,
  message: DocsMessage,
  events: DocsEvents,
  restore: false,
  queries: {
    searchIndex: {
      query: DocsSearchIndex,
      dropPrevious: true,
      restore: false,
      args: ({
        props,
        model,
      }: {
        props: SearchProps;
        model: typeof DocsSearchModel.Type;
      }) =>
        props.remoteSearch && model.open ? { locale: props.locale } : undefined,
    },
    fallback: {
      query: DocsSearch,
      debounce: "150 millis",
      dropPrevious: true,
      restore: false,
      args: ({
        props,
        model,
        queries,
      }: {
        props: SearchProps;
        model: typeof DocsSearchModel.Type;
        queries: { searchIndex: IndexResult };
      }) => {
        const q = model.query.trim().slice(0, 200);
        return props.remoteSearch &&
          model.open &&
          q &&
          AsyncResult.isFailure(queries.searchIndex)
          ? { locale: props.locale, q }
          : undefined;
      },
    },
  },
} as const;

const definition = Component.define(docsOptions);
type DocsUpdate = Parameters<ReturnType<typeof definition.update>>[0];
export const docsBehaviours: {
  init: () => typeof DocsSearchModel.Type;
  update: (
    $: DocsUpdate,
    message: typeof DocsMessage.Type,
  ) => typeof DocsSearchModel.Type | ReturnType<DocsUpdate["set"]>;
} = {
  init: () => ({ query: "", open: false }),
  update: definition.update({
    Opened: ({ model }) => ({ ...model, open: true }),
    QueryChanged: ({ model }, { query }) => ({ ...model, query }),
    Closed: () => ({ query: "", open: false }),
    Selected: ($, { href }) =>
      $.set({ query: "", open: false }).emit(DocsEvents.Selected({ href })),
  }),
};

export const docsSearchResults = (
  groups: typeof DocsLayoutProps.Type.groups,
  query: string,
  result: IndexResult | undefined,
  remote: boolean | undefined,
  href: (path: string) => string = (path) => path,
  fallback?: FallbackResult,
) => {
  if (!remote || !query.trim())
    return { groups: docsSearchGroups(groups, query), loading: false };

  const linkItem = (link: DocsLink) => ({
    id: href(link.path),
    label: link.title,
    description: link.description,
  });
  const items =
    result && AsyncResult.isSuccess(result)
      ? rankDocsSearch(result.value, query).map(({ link }) => linkItem(link))
      : fallback && AsyncResult.isSuccess(fallback)
        ? fallback.value.map(linkItem)
        : rankDocsSearch(
            groups.flatMap(({ items }) =>
              items
                .filter((item) => !item.external)
                .map((item) => ({
                  item,
                  title: normalizeDocsSearch(item.label),
                  text: itemSearchText(item),
                })),
            ),
            query,
          ).map(({ item }) => ({
            id: item.href,
            label: item.label,
            description: item.description,
          }));
  return {
    groups: [{ heading: "", items }],
    loading:
      items.length === 0 &&
      (result && AsyncResult.isFailure(result)
        ? !fallback ||
          AsyncResult.isInitial(fallback) ||
          AsyncResult.isWaiting(fallback)
        : !result ||
          AsyncResult.isInitial(result) ||
          AsyncResult.isWaiting(result)),
  };
};
