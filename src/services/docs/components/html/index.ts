import { Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { AppBrand } from "../../../../components/app-brand/html";
import { Loading } from "../../../../components/loading/html";
import { SearchMenu } from "../../../../components/search-menu/html";
import {
  SidebarHtmlNavItem,
  SidebarLayout,
} from "../../../../components/sidebar-layout/html";
import {
  Blocks,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "@/lib/lucide-effect";
import {
  docsArticleClasses as articleClasses,
  docsFooterClasses as footerClasses,
} from "../classes";
import {
  DocsMessage as Message,
  DocsEvents,
  defaultDocsHref,
  docsBehaviours,
  docsDefaultMessages,
  docsGroups,
  docsPageNeighbors,
  docsSidebarGroups,
  isDocsDocumentLoading,
  docsOptions,
  docsSearchResults,
  type DocsHref,
} from "../index";
import {
  DocsArticleProps,
  DocsLayoutProps,
  DocsPageLink,
  DocsPropsSchema,
} from "../schema";
import {
  DocsDocument,
  docsSearchIndexLayer,
  docsSearchLayer,
} from "../../client";
import { MarkdownContent } from "../../../../components/markdown/html";
import { markdownTitleClass } from "../../../../components/markdown/classes";
import { MarkdownHtmlPropsSchema } from "../../../../components/markdown/schema";
import { DocsDocumentSchema } from "../../schema";
export { matchesDocsSearch, normalizeDocsSearch } from "../index";

const PageLink = DocsPageLink.mapFields((fields) => ({
  ...fields,
  icon: SidebarHtmlNavItem.fields.icon,
})).annotate({ identifier: "DocsHtmlPageLink" });

const LayoutProps = DocsLayoutProps.mapFields((fields) => ({
  ...fields,
  groups: Schema.Array(
    Schema.Struct({ label: Schema.String, items: Schema.Array(PageLink) }),
  ),
})).annotate({ identifier: "DocsHtmlLayoutProps" });

const createDocsLayout = (href: DocsHref) =>
  Html.component({
    ...docsOptions,
    props: LayoutProps,
    slots: ["content", "brandIcon", "headerActions"],
  })
    .make({
      ...docsBehaviours,
      view: (h, { query }) => {
        const {
          brand,
          locale,
          currentPath,
          groups,
          repository,
          searchLabel,
          searchEmpty,
          skipLabel,
          enableShortcut,
        } = h.props;
        const contentId = h.id("content");
        return h.div.children(
          h.a
            .attr("href", `#${contentId}`)
            .class(
              "bg-background sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:p-2",
            )
            .children(skipLabel),
          SidebarLayout(h, {
            props: {
              locale,
              currentPath,
              sidebarCollapsible: "offcanvas",
              groups: docsSidebarGroups(
                groups,
                h.props.sidebarParents,
                (path) => href(path, locale),
              ),
            },
            slots: {
              sidebarHeader: h.a
                .attrs({ href: brand.href, "aria-label": brand.label })
                .children(
                  AppBrand(h, {
                    props: {
                      label: brand.label,
                      subtitle: brand.subtitle ?? "",
                      imageSrc: brand.imageSrc,
                      variant: "sidebar",
                      classNames: { label: "leading-4" },
                    },
                    slots: {
                      icon: [
                        h.span
                          .class("peer contents")
                          .children(h.slots.brandIcon),
                        Blocks(h, {
                          size: 16,
                          className: "hidden peer-empty:block",
                        }),
                      ],
                    },
                  }),
                ),
              headerActions: [
                repository &&
                  h.a
                    .attrs({
                      href: repository.href,
                      target: "_blank",
                      rel: "noreferrer",
                    })
                    .class(
                      "text-muted-foreground hover:text-foreground hidden items-center gap-1.5 text-sm lg:flex",
                    )
                    .children(repository.label, ExternalLink(h, { size: 14 })),
                SearchMenu(h, {
                  props: {
                    locale,
                    query,
                    title: searchLabel,
                    placeholder: `${searchLabel}...`,
                    inputPlaceholder: searchLabel,
                    emptyMessage: searchEmpty,
                    enableShortcut,
                    shouldFilter: false,
                    ...docsSearchResults(
                      groups,
                      query,
                      h.queries.searchIndex,
                      h.props.remoteSearch,
                      (path) => href(path, locale),
                      h.queries.fallback,
                    ),
                  },
                  onEmit: {
                    QueryChanged: Message.QueryChanged,
                    OpenChanged: ({ open }) =>
                      open ? Message.Opened() : undefined,
                    Closed: () => Message.Closed(),
                    Selected: ({ id }) => Message.Selected({ href: id }),
                  },
                }),
                h.slots.headerActions,
              ],
              content: h.div
                .attrs({ id: contentId, tabindex: "-1" })
                .class("min-w-0 scroll-mt-20")
                .children(h.slots.content),
            },
          }),
        );
      },
    })
    .pipe(
      Component.provide(docsSearchIndexLayer),
      Component.provide(docsSearchLayer),
    );

export const DocsLayout = createDocsLayout(defaultDocsHref);

export const DocsArticle = Html.component({
  name: "DocsArticle",
  props: DocsArticleProps,
  slots: ["body", "titleIcon"],
  model: Schema.Null,
  message: Schema.Never,
  restore: false,
}).make({
  init: ($) => $.set(null),
  update: () => null,
  view: (h) => {
    const { title, description, tocLabel, headings } = h.props;
    const toc = () =>
      h.ol
        .class(articleClasses.tocList)
        .children(
          headings.map(({ id, title, depth }) =>
            h.li
              .key(id)
              .children(
                h.a
                  .attr("href", `#${id}`)
                  .class(
                    articleClasses.tocLink,
                    articleClasses.tocLinkLevel[depth],
                  )
                  .children(title),
              ),
          ),
        );
    return h.div.class(articleClasses.container).children(
      h.div.class(articleClasses.grid).children(
        h.article.class("min-w-0").children(
          h.header
            .class("mb-8 space-y-3")
            .children(
              h.h1.class(markdownTitleClass).children(h.slots.titleIcon, title),
              description &&
                h.p
                  .class("text-muted-foreground max-w-2xl leading-7")
                  .children(description),
            ),
          headings.length > 0 &&
            h.details.class(articleClasses.inlineToc).children(
              h.summary.class(articleClasses.tocTrigger).children(
                h.span.children(tocLabel),
                ChevronDown(h, {
                  size: 16,
                  className: articleClasses.tocChevron,
                }),
              ),
              h.nav
                .attr("aria-label", tocLabel)
                .class(articleClasses.tocPanel)
                .children(toc()),
            ),
          h.slots.body,
        ),
        headings.length > 0 &&
          h.nav
            .attr("aria-label", tocLabel)
            .class(articleClasses.sidebarToc)
            .children(
              h.p.class("mb-3 text-sm font-semibold").children(tocLabel),
              toc(),
            ),
      ),
    );
  },
});

export const createDocs = ({
  href: localize = defaultDocsHref,
}: { href?: DocsHref } = {}) => {
  const Layout = createDocsLayout(localize);
  return Html.component({
    name: "Docs",
    props: Schema.Struct({
      ...DocsPropsSchema.fields,
      layout: Schema.optional(
        LayoutProps.mapFields(
          ({
            searchLabel: _search,
            searchEmpty: _empty,
            skipLabel: _skip,
            ...fields
          }) => ({
            ...fields,
            locale: Schema.optional(fields.locale),
            currentPath: Schema.optional(fields.currentPath),
            groups: Schema.optional(fields.groups),
          }),
        ),
      ),
      article: Schema.optional(
        DocsArticleProps.mapFields(({ tocLabel: _toc, ...fields }) => fields),
      ),
      markdown: Schema.optional(MarkdownHtmlPropsSchema),
      initialData: Schema.optional(DocsDocumentSchema),
    }),
    slots: ["body", "markdown", "headerActions", "brandIcon", "titleIcon"],
    events: DocsEvents,
    model: Schema.Null,
    message: DocsEvents,
    queries: {
      document: {
        query: DocsDocument,
        args: ({ props }) =>
          props.article || props.initialData
            ? undefined
            : {
                locale: props.locale ?? props.layout?.locale ?? "en",
                ...(props.slug && { slug: props.slug }),
              },
      },
    },
  }).make({
    init: ($) => $.set(null),
    update: { Selected: ($, event) => $.emit(event) },
    view: (h) => {
      const { layout, article, markdown, messages, slug } = h.props;
      const locale = h.props.locale ?? layout?.locale ?? "en";
      const href = (path: string) => localize(path, locale);
      const defaults = docsDefaultMessages[locale];
      const result = h.queries.document;
      const data =
        h.props.initialData ??
        (AsyncResult.isSuccess(result) ? result.value : undefined);
      const loading =
        !article &&
        !h.props.initialData &&
        isDocsDocumentLoading(result, data?.page, locale, slug);
      const page = loading ? undefined : data?.page;
      const source = page?.rawPath && (messages?.source ?? defaults.source);
      const articleProps = {
        title: page?.title ?? messages?.notFound ?? defaults.notFound,
        ...(page && { description: page.description }),
        headings: page?.headings ?? [],
        ...article,
        tocLabel: messages?.toc ?? defaults.toc,
      };
      const body =
        markdown ??
        (page && {
          document: page.document,
          codeBlocks: page.codeBlocks,
          locale: page.locale,
        });
      const links = data?.links;
      const groups =
        layout?.groups ??
        (links ? docsGroups(links, href, messages?.sections) : []);
      const currentPath = page
        ? href(page.path)
        : (layout?.currentPath ??
          href(slug && slug !== "introduction" ? `/docs/${slug}` : "/docs"));
      const { previous, next } = docsPageNeighbors(groups, currentPath);
      return Layout(h, {
        props: {
          ...layout,
          locale,
          brand: layout?.brand ?? {
            href: href("/docs"),
            label: defaults.search,
          },
          currentPath,
          remoteSearch: layout?.remoteSearch ?? true,
          groups,
          searchLabel: messages?.search ?? defaults.search,
          searchEmpty: messages?.searchEmpty ?? defaults.searchEmpty,
          skipLabel: messages?.skip ?? defaults.skip,
        },
        onEmit: { Selected: DocsEvents.Selected },
        slots: {
          brandIcon: h.slots.brandIcon,
          headerActions: h.slots.headerActions,
          content: loading
            ? Loading(h, {
                props: {
                  locale,
                  label: messages?.loading ?? defaults.loading,
                  variant: "centered",
                },
              })
            : DocsArticle(h, {
                props: articleProps,
                slots: {
                  titleIcon: h.slots.titleIcon,
                  body: [
                    h.slots.markdown ??
                      (body && MarkdownContent(h, { props: body })),
                    h.slots.body,
                    page &&
                      (source || previous || next) &&
                      h.footer.class(footerClasses.footer).children(
                        source &&
                          h.a
                            .attr("href", page.rawPath)
                            .class(footerClasses.source)
                            .children(source),
                        (previous || next) &&
                          h.nav
                            .attr(
                              "aria-label",
                              messages?.pageNavigation ??
                                defaults.pageNavigation,
                            )
                            .class(footerClasses.nav)
                            .children(
                              previous &&
                                h.a
                                  .attr("href", previous.href)
                                  .attr("rel", "prev")
                                  .class(footerClasses.card)
                                  .children(
                                    h.span.class(footerClasses.label).children(
                                      ChevronLeft(h, {
                                        className: footerClasses.icon,
                                      }),
                                      messages?.previous ?? defaults.previous,
                                    ),
                                    h.span
                                      .class(footerClasses.title)
                                      .children(previous.label),
                                  ),
                              next &&
                                h.a
                                  .attr("href", next.href)
                                  .attr("rel", "next")
                                  .class(footerClasses.card, footerClasses.next)
                                  .children(
                                    h.span
                                      .class(footerClasses.label, "justify-end")
                                      .children(
                                        messages?.next ?? defaults.next,
                                        ChevronRight(h, {
                                          className: footerClasses.icon,
                                        }),
                                      ),
                                    h.span
                                      .class(footerClasses.title)
                                      .children(next.label),
                                  ),
                            ),
                      ),
                  ],
                },
              }),
        },
      });
    },
  });
};

export const Docs = createDocs();
