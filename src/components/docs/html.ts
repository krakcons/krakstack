import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { AppBrand } from "@/components/app-brand/html";
import { SearchMenu } from "@/components/search-menu/html";
import {
  SidebarHtmlNavItem,
  SidebarLayout,
} from "@/components/sidebar-layout/html";
import { ChevronDown, ExternalLink } from "@/lib/lucide-effect";
import { docsArticleClasses as articleClasses } from "./classes";
import {
  DocsMessage as Message,
  docsBehaviours,
  docsOptions,
  docsSearchGroups,
} from "./index";
import { DocsArticleProps, DocsLayoutProps, DocsPageLink } from "./schema";
export { matchesDocsSearch, normalizeDocsSearch } from "./index";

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

const Events = UiSchema.TaggedEnum({
  Selected: { href: Schema.String },
}).annotate({ identifier: "DocsHtmlLayoutEvents" });

export const DocsLayout = Html.component({
  ...docsOptions,
  props: LayoutProps,
  slots: ["content", "brandIcon", "headerActions"],
  events: Events,
}).make({
  ...docsBehaviours,
  update: ($, message) => {
    const model = docsBehaviours.update($, message);
    return message._tag === "Selected"
      ? $.set(model).emit(Events.Selected({ href: message.href }))
      : model;
  },
  view: (h, query) => {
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
        props: { locale, currentPath, groups },
        slots: {
          sidebarHeader: h.a
            .attrs({ href: brand.href, "aria-label": brand.label })
            .children(
              AppBrand(h, {
                props: {
                  label: brand.label,
                  subtitle: brand.subtitle ?? "",
                  variant: "sidebar",
                  classNames: { label: "leading-4" },
                },
                slots: { icon: h.slots.brandIcon },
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
                placeholder: searchLabel,
                inputPlaceholder: searchLabel,
                emptyMessage: searchEmpty,
                enableShortcut,
                shouldFilter: false,
                groups: docsSearchGroups(groups, query),
              },
              onEmit: {
                QueryChanged: Message.QueryChanged,
                OpenChanged: ({ open }) =>
                  open ? undefined : Message.Closed(),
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
});

export const DocsArticle = Html.component({
  name: "DocsArticle",
  props: DocsArticleProps,
  slots: ["body"],
  model: Schema.Null,
  message: Schema.Never,
  restore: false,
}).make({
  init: () => null,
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
    return h.div
      .class(articleClasses.container)
      .children(
        h.div
          .class(articleClasses.grid)
          .children(
            h.article
              .class("min-w-0")
              .children(
                h.header
                  .class("mb-8 space-y-3")
                  .children(
                    h.h1
                      .class("text-3xl font-bold tracking-tight sm:text-4xl")
                      .children(title),
                    description &&
                      h.p
                        .class("text-muted-foreground max-w-2xl leading-7")
                        .children(description),
                  ),
                headings.length > 0 &&
                  h.details
                    .class(articleClasses.inlineToc)
                    .children(
                      h.summary
                        .class(articleClasses.tocTrigger)
                        .children(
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
