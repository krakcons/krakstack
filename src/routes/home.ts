import { Schema } from "effect";
import { lazy } from "react";
import { Head, UiSchema } from "effect/ui";
import { Html, HtmlHead } from "effect/ui/html";
import { NavigationMenu } from "effect/ui/kit";
import { buttonVariants } from "@/components/effectcn/button";
import {
  NavigationMenuChevron,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPanelLink,
  NavigationMenuPopup,
  NavigationMenuPortal,
  NavigationMenuPositioner,
  NavigationMenuRoot,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@/components/effectcn/navigation-menu";
import {
  KrakstackLogo,
  krakstackModules,
  krakstackProducts,
} from "@/components/krakstack-logo";
import {
  SearchMenu,
  type SearchMenuGroup,
} from "@/components/search-menu/html";
import { SiteAppearance } from "@/components/site-appearance";
import { ReactIsland } from "@/components/island/html";
import {
  krakstackRepositories,
  krakstackTemplateHref,
} from "@/lib/krakstack-repositories";
import { Blocks, ChevronRight, PanelLeft } from "@/lib/lucide-effect";
import {
  getRegistryDocsSlug,
  getRegistryGroup,
  registryItems,
} from "@/lib/registry";
import { createSeo } from "@/lib/seo";
import { m } from "@/paraglide/messages";
import { localizeHref } from "@/paraglide/runtime";
import assetsModule from "@/services/assets/registry-item.json";
import { DocsLocale } from "@/services/docs/schema";
import webhooksModule from "@/services/webhooks/registry-item.json";
import notificationsModule from "../../packages/notifications/src/registry-item.json";

const githubHref = "https://github.com/krakcons/krakstack";
const origin = "https://krakstack.net";
const siteSeo = createSeo({
  origin,
  locales: ["en", "fr"],
  siteName: "KrakStack",
  sameAs: [githubHref],
});
const Message = UiSchema.TaggedEnum({
  Selected: { id: Schema.String },
  NavigationOpened: { value: Schema.String },
  NavigationClosed: {},
});
const Events = UiSchema.TaggedEnum({ Navigate: { href: Schema.String } });
type SearchItem =
  | (typeof registryItems)[number]
  | typeof assetsModule
  | typeof webhooksModule
  | typeof notificationsModule;

// These modules have npm install guides but no shadcn registry entries.
const bySection = new Map<string, SearchItem[]>([
  ["Modules", [assetsModule, webhooksModule, notificationsModule]],
]);
for (const item of registryItems) {
  const name = getRegistryGroup(item);
  const group = bySection.get(name);
  if (group) group.push(item);
  else bySection.set(name, [item]);
}

const HomeGallery = lazy(() =>
  import("@/components/home-component-previews").then(({ HomeGallery }) => ({
    default: HomeGallery,
  })),
);

const gallerySkeletonHeights = [
  "h-52",
  "h-56",
  "h-44",
  "h-64",
  "h-44",
  "h-48",
  "h-52",
  "h-48",
  "h-56",
  "h-48",
  "h-44",
  "h-44",
  "h-52",
];

export const Home = Html.component({
  name: "Home",
  props: Schema.Struct({ locale: DocsLocale }),
  model: Schema.Struct({ openNavigation: Schema.NullOr(Schema.String) }),
  message: Message,
  events: Events,
}).make({
  init: () => ({ openNavigation: null }),
  update: {
    Selected: ($, { id }) => $.emit(Events.Navigate({ href: id })),
    NavigationOpened: ($, { value }) => $.evolve({ openNavigation: value }),
    NavigationClosed: ($) => $.evolve({ openNavigation: null }),
  },
  head: ({ props: { locale } }) => {
    const title = `${m.home_title({}, { locale })} | KrakStack`;
    const { meta, links } = siteSeo({
      title,
      description: m.home_description({}, { locale }),
      locale,
    });
    return [
      Head.title(title),
      ...meta.flatMap(({ name, property, content }) => {
        if (!content) return [];
        if (name) return [HtmlHead.meta({ name, content })];
        return property ? [HtmlHead.meta({ property, content })] : [];
      }),
      ...links.map((link) =>
        HtmlHead.link({
          rel: link.rel,
          href: link.href,
          hreflang: "hrefLang" in link ? link.hrefLang : undefined,
        }),
      ),
      HtmlHead.jsonLd({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "KrakStack",
        url: origin,
        publisher: {
          "@type": "Organization",
          name: "KrakStack",
          url: origin,
          sameAs: [githubHref],
        },
      }),
    ];
  },
  view: (h, model) => {
    const { locale } = h.props;
    const docs = localizeHref("/docs", { locale });
    const destinations = [
      { product: "registry" as const, href: docs },
      ...krakstackRepositories,
    ];
    const groups: readonly SearchMenuGroup[] = [
      {
        heading: m.krakstack_repositories_heading(),
        items: [
          {
            id: krakstackTemplateHref,
            label: m.krakstack_site_template_title(),
            description: m.krakstack_site_template_description(),
            keywords: ["template", "starter", "demo", "template.krakstack.net"],
          },
        ],
      },
      ...Array.from(bySection, ([heading, items]) => ({
        heading: heading === "Modules" ? m.docs_section_modules() : heading,
        items: items.map((item) => {
          const slug = getRegistryDocsSlug(item.name);
          const moduleMeta = heading === "Modules" ? item.meta : undefined;
          return {
            id: localizeHref(`/docs/${slug}`, { locale }),
            label:
              moduleMeta?.title?.[locale] ??
              ("title" in item ? item.title : undefined) ??
              item.name,
            description:
              moduleMeta?.description?.[locale] ??
              ("description" in item ? item.description : undefined),
            keywords: [item.name, slug],
          };
        }),
      })),
    ];
    const navigation = NavigationMenu(h, {
      props: { value: model.openNavigation, align: "start", sideOffset: 8 },
      onEmit: {
        RequestedOpen: ({ value }) => Message.NavigationOpened({ value }),
        RequestedClose: () => Message.NavigationClosed(),
        Settled: () => undefined,
      },
      view: (menu) => {
        const projects = () =>
          destinations.map(({ product, href }) =>
            NavigationMenuPanelLink(h, menu, { href, class: "text-lg" })
              .key(product)
              .attrs({
                target: product === "registry" ? undefined : "_blank",
                rel: product === "registry" ? undefined : "noreferrer",
              })
              .children(KrakstackLogo(h, krakstackProducts[product])),
          );
        const modules = () =>
          krakstackModules.map((module) =>
            NavigationMenuPanelLink(h, menu, {
              href: localizeHref(module.href, { locale }),
              class: "text-lg",
            })
              .key(module.href)
              .children(KrakstackLogo(h, module)),
          );
        const projectLabel = m.home_nav_projects();
        const modulesLabel = m.docs_section_modules();
        const panels = [
          { value: "projects", label: projectLabel },
          { value: "modules", label: modulesLabel },
        ];
        const links = [
          { href: "#component-previews", label: m.home_nav_previews() },
          { href: docs, label: m.home_nav_docs() },
        ];
        return NavigationMenuRoot(h, menu, {
          label: m.home_primary_navigation(),
          class: "order-last md:order-none",
        }).children(
          NavigationMenuList(h, menu).children(
            panels.map(({ value, label }) =>
              NavigationMenuItem(h, menu, {
                key: value,
                class: "hidden md:block",
              }).children(
                NavigationMenuTrigger(h, menu, { value }).children(
                  label,
                  NavigationMenuChevron(h),
                ),
              ),
            ),
            links.map(({ href, label }) =>
              NavigationMenuItem(h, menu, {
                key: href,
                class: "hidden md:block",
              }).children(
                NavigationMenuLink(h, menu, { href }).children(label),
              ),
            ),
            NavigationMenuItem(h, menu, {
              key: "mobile",
              class: "md:hidden",
            }).children(
              NavigationMenuTrigger(h, menu, {
                value: "mobile",
                class: "size-9 justify-center border px-0",
              }).children(
                PanelLeft(h, { size: 16 }),
                h.span.class("sr-only").children(m.home_menu()),
              ),
            ),
          ),
          NavigationMenuPortal(h, menu)?.children(
            NavigationMenuPositioner(h, menu).children(
              NavigationMenuPopup(h, menu).children(
                NavigationMenuViewport(h, menu).children(
                  menu.value === "mobile"
                    ? h.div
                        .class("max-h-[70dvh] w-64 overflow-y-auto p-2")
                        .children(
                          h.h2
                            .class("px-3 py-1 font-medium")
                            .children(projectLabel),
                          projects(),
                          h.h2
                            .class("mt-2 border-t px-3 pt-2 font-medium")
                            .children(modulesLabel),
                          modules(),
                          h.div.class("mt-2 border-t pt-2").children(
                            links.map(({ href, label }) =>
                              NavigationMenuPanelLink(h, menu, { href })
                                .key(href)
                                .children(label),
                            ),
                            NavigationMenuPanelLink(h, menu, {
                              href: githubHref,
                            })
                              .attrs({ target: "_blank", rel: "noreferrer" })
                              .children(m.home_view_github()),
                          ),
                        )
                    : h.div
                        .class("grid w-[32rem] grid-cols-2 gap-1 p-2")
                        .children(
                          menu.value === "projects" ? projects() : modules(),
                        ),
                ),
              ),
            ),
          ),
        );
      },
    });
    return h.div.children(
      h.header.class("bg-background sticky top-0 z-30 border-b").children(
        h.div
          .class("flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8")
          .children(
            h.a
              .attr("href", localizeHref("/", { locale }))
              .class("flex min-w-0 items-center text-lg sm:text-xl")
              .children(KrakstackLogo(h)),
            navigation,
            h.div
              .class(
                "ml-auto flex shrink-0 items-center gap-1.5 text-sm sm:gap-2",
              )
              .children(
                h.a
                  .attrs({
                    href: githubHref,
                    target: "_blank",
                    rel: "noreferrer",
                  })
                  .class(
                    "text-muted-foreground hover:text-foreground hidden px-2 md:inline-flex",
                  )
                  .children(m.home_view_github()),
                SearchMenu(h, {
                  props: {
                    locale,
                    groups,
                    className:
                      "sm:!size-9 sm:!justify-center sm:!px-0 lg:!h-9 lg:!w-56 lg:!justify-start lg:!gap-2.5 lg:!px-2.5 sm:[&>kbd]:!hidden lg:[&>kbd]:!inline-flex sm:[&>span]:!hidden lg:[&>span]:!block",
                    title: m.registry_search_title(),
                    description: m.registry_search_description(),
                    placeholder: m.registry_search_placeholder(),
                    inputPlaceholder: m.registry_search_input_placeholder(),
                    emptyMessage: m.registry_search_empty(),
                  },
                  onEmit: {
                    Selected: Message.Selected,
                    OpenChanged: () => undefined,
                    QueryChanged: () => undefined,
                  },
                }),
                SiteAppearance(h, { props: { locale } }),
              ),
          ),
      ),
      h.main.class("px-3 pb-4 sm:px-6 sm:pb-8 lg:px-8").children(
        h.section.class("py-9 sm:py-11 md:text-center").children(
          h.p
            .class(
              "text-muted-foreground mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold tracking-wide uppercase",
            )
            .children(Blocks(h, { size: 14 }), m.home_eyebrow()),
          h.h1
            .class(
              "mx-auto max-w-4xl text-[clamp(2.3rem,5vw,3.75rem)] leading-[1.02] font-bold tracking-[-0.055em] text-balance",
            )
            .children(m.home_title()),
          h.p
            .class(
              "text-muted-foreground mx-auto mt-4 max-w-xl text-base leading-relaxed sm:text-lg",
            )
            .children(m.home_description()),
          h.div.class("mt-6 flex flex-wrap gap-3 md:justify-center").children(
            h.a
              .attr("href", docs)
              .class(buttonVariants({ size: "lg" }))
              .children(
                m.home_browse_registry(),
                ChevronRight(h, { size: 16 }),
              ),
            h.a
              .attr("href", "#component-previews")
              .class(buttonVariants({ size: "lg", variant: "outline" }))
              .children(m.home_gallery_action()),
          ),
        ),
        h.div
          .id("component-previews")
          .class("group/gallery scroll-mt-24")
          .children(
            h.div
              .attr("role", "status")
              .class(
                "group-has-[[data-home-gallery]]/gallery:hidden group-has-[[role=alert]]/gallery:hidden",
              )
              .children(
                h.span
                  .class("sr-only")
                  .children(m.page_loading({}, { locale })),
                h.div
                  .attr("aria-hidden", "true")
                  .class("[columns:15rem_4] space-y-4 gap-4 pb-6")
                  .children(
                    gallerySkeletonHeights.map((height, index) =>
                      h.div
                        .key(String(index))
                        .class(
                          "bg-card flex break-inside-avoid flex-col gap-4 rounded-xl border p-4 motion-safe:animate-pulse",
                          height,
                        )
                        .children(
                          h.div.class("bg-muted h-4 w-2/5 rounded"),
                          h.div.class("bg-muted flex-1 rounded-md"),
                        ),
                    ),
                  ),
              ),
            ReactIsland(h, {
              component: HomeGallery,
              props: { locale },
              locale,
              hydrate: true,
            }).class("block [&>p[role=status]]:hidden"),
          ),
      ),
    );
  },
});
