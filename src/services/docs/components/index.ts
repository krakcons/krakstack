import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { AsyncResult } from "effect/reactivity";
import { DocsSearch } from "../client";
import { DocsLocale, type DocsLink } from "../schema";
import type { DocsLayoutProps } from "./schema";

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

export const normalizeDocsSearch = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

export const matchesDocsSearch = (query: string) => {
  const terms = normalizeDocsSearch(query.trim().slice(0, 200)).split(/\s+/);
  return (searchText: string) =>
    terms.every((term) => searchText.includes(term));
};

export const docsSearchGroups = (
  groups: typeof DocsLayoutProps.Type.groups,
  query: string,
) => {
  const matches = matchesDocsSearch(query);
  return groups.map(({ label, items }) => ({
    heading: label,
    items: items
      .filter(
        (item) =>
          !item.external &&
          matches(
            item.searchText ??
              normalizeDocsSearch(`${item.label} ${item.description ?? ""}`),
          ),
      )
      .map(({ href, label, description }) => ({
        id: href,
        label,
        description,
      })),
  }));
};

export const DocsMessage = UiSchema.TaggedEnum({
  QueryChanged: { query: Schema.String },
  Closed: {},
  Selected: { href: Schema.String },
}).annotate({ identifier: "DocsLayoutMessage" });

export const DocsEvents = UiSchema.TaggedEnum({
  Selected: { href: Schema.String },
}).annotate({ identifier: "DocsEvents" });

export const docsOptions = {
  name: "DocsLayout",
  props: Schema.Struct({
    locale: DocsLocale,
    remoteSearch: Schema.optional(Schema.Boolean),
  }),
  model: Schema.String,
  message: DocsMessage,
  events: DocsEvents,
  restore: false,
  queries: {
    search: {
      query: DocsSearch,
      debounce: "150 millis",
      dropPrevious: true,
      args: ({
        props,
        model,
      }: {
        props: { locale: "en" | "fr"; remoteSearch?: boolean | undefined };
        model: string;
      }) => {
        const q = model.trim().slice(0, 200);
        return props.remoteSearch && q
          ? { locale: props.locale, q }
          : undefined;
      },
    },
  },
} as const;

const definition = Component.define(docsOptions);
type DocsUpdate = Parameters<ReturnType<typeof definition.update>>[0];
export const docsBehaviours: {
  init: () => string;
  update: (
    $: DocsUpdate,
    message: typeof DocsMessage.Type,
  ) => string | ReturnType<DocsUpdate["set"]>;
} = {
  init: () => "",
  update: definition.update({
    QueryChanged: (_, { query }) => query,
    Closed: () => "",
    Selected: ($, { href }) => $.set("").emit(DocsEvents.Selected({ href })),
  }),
};

export const isDocsSearchLoading = (
  query: string,
  result: AsyncResult.AsyncResult<readonly DocsLink[], unknown> | undefined,
  remote: boolean | undefined,
) =>
  !!remote &&
  !!query.trim() &&
  (!result || AsyncResult.isInitial(result) || AsyncResult.isWaiting(result));

export const searchGroups = (
  groups: typeof DocsLayoutProps.Type.groups,
  query: string,
  result: AsyncResult.AsyncResult<readonly DocsLink[], unknown> | undefined,
  remote: boolean | undefined,
  href: (path: string) => string = (path) => path,
) =>
  !remote || !query.trim()
    ? docsSearchGroups(groups, query)
    : result && AsyncResult.isSuccess(result)
      ? [
          {
            heading: "",
            items: result.value.map((page) => ({
              id: href(page.path),
              label: page.title,
              description: page.description,
            })),
          },
        ]
      : [];
