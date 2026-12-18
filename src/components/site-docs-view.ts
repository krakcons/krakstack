import { Effect, Schema, Stream } from "effect";
import { lazy } from "react";
import { Command, Component, Mount, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { krakstackModules } from "@/components/krakstack-logo";
import {
  MarkdownContent,
  type MarkdownContentProps,
} from "@/components/markdown/html";
import { MarkdownInstallationMethod } from "@/components/markdown/schema";
import { SiteAppearance } from "@/components/site-appearance";
import { ReactIsland } from "@/components/island/html";
import { SidebarHtmlNavItem } from "@/components/sidebar-layout/html";
import { AccessTable } from "@/lib/access/table/html";
import { createLucideIcon } from "@/lib/lucide-effect";
import {
  assetsAccessTable,
  assetsMarkdownSections,
} from "@/services/docs/assets-docs";
import { tablePreviewQuery } from "@/components/data-table/query.preview";
import { DataTableQuerySchema } from "@/components/data-table/schema";
import {
  getRegistryTabPreferences,
  registryTabCookies,
} from "@/lib/registry-tab-preferences";
import { createDocs } from "@/services/docs/components/html";
import {
  DocsLayoutProps,
  DocsPageLink,
} from "@/services/docs/components/schema";
import { docsBrowserDocumentLayer } from "@/services/docs/client";
import { DocsLink, DocsPageSchema } from "@/services/docs/schema";
import { m } from "@/paraglide/messages";
import { localizeHref } from "@/paraglide/runtime";
import {
  getPlatformPreview,
  selectPreviewPlatform,
} from "@/components/registry-previews/platform-preview";

const Docs = createDocs({
  href: (path, locale) => localizeHref(path, { locale }),
});

const Platform = Schema.Literals(["react", "html"]);
export const Preferences = Schema.Struct({
  platform: Platform,
  installation: MarkdownInstallationMethod,
}).annotate({ identifier: "SiteDocsPreferences" });

const SiteDocsLayoutProps = DocsLayoutProps.mapFields((fields) => ({
  ...fields,
  groups: Schema.Array(
    Schema.Struct({
      label: Schema.String,
      items: Schema.Array(
        DocsPageLink.mapFields((fields) => ({
          ...fields,
          icon: SidebarHtmlNavItem.fields.icon,
        })),
      ),
    }),
  ),
})).annotate({ identifier: "SiteDocsLayoutProps" });

export const SiteDocsViewProps = Schema.Struct({
  page: DocsPageSchema,
  links: Schema.Array(DocsLink),
  layout: SiteDocsLayoutProps,
  preferences: Preferences,
  search: DataTableQuerySchema,
}).annotate({ identifier: "SiteDocsViewProps" });

const Message = UiSchema.TaggedEnum({
  PlatformSelected: { platform: Schema.String },
  InstallationSelected: { method: MarkdownInstallationMethod },
  Navigated: { href: Schema.String },
  UpdatedQuery: { query: DataTableQuerySchema },
  LoadedPreferences: { preferences: Preferences },
});

const Events = UiSchema.TaggedEnum({
  Navigate: { href: Schema.String },
  UpdatedQuery: { query: DataTableQuerySchema },
});

const LoadPreferences = Mount.make(
  "SiteDocs/LoadPreferences",
  { args: {} },
  () =>
    Effect.sync(() =>
      Message.LoadedPreferences({
        preferences: getRegistryTabPreferences(document.cookie),
      }),
    ),
);

const RegistryReactPreview = lazy(() =>
  import("@/components/registry-previews/react-preview").then(
    ({ RegistryReactPreview }) => ({ default: RegistryReactPreview }),
  ),
);

const isQuery = Schema.is(DataTableQuerySchema);
const PreviewQuery = Mount.makeStream(
  "SiteDocs/PreviewQuery",
  { args: { query: DataTableQuerySchema } },
  (node: HTMLElement, { query }, changes) => {
    let current = query;
    let target: EventTarget | null = null;
    const publish = () =>
      target?.dispatchEvent(
        new CustomEvent(tablePreviewQuery.state, { detail: current }),
      );
    return Stream.mergeAll(
      [
        Stream.fromEventListener<Event>(node, tablePreviewQuery.read).pipe(
          Stream.tap((event) =>
            Effect.sync(() => {
              target = event.target;
              publish();
            }),
          ),
          Stream.drain,
        ),
        Stream.fromEventListener<CustomEvent>(
          node,
          tablePreviewQuery.change,
        ).pipe(
          Stream.map((event) => event.detail),
          Stream.filter(isQuery),
          Stream.map((query) => Message.UpdatedQuery({ query })),
        ),
        changes.pipe(
          Stream.tap(({ query }) =>
            Effect.sync(() => {
              current = query;
              publish();
            }),
          ),
          Stream.drain,
        ),
      ],
      { concurrency: "unbounded" },
    );
  },
);

const PersistPreference = Command.make(
  "SiteDocs/PersistPreference",
  {
    args: {
      key: Schema.Literals(["platform", "installation"]),
      value: Schema.String,
    },
  },
  ({ key, value }) =>
    Effect.sync(() => {
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${registryTabCookies[key]}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    }),
);

const htmlPreviews = new Map<string, ReturnType<typeof makeHtmlPreview>>();
const makeHtmlPreview = (
  preview: NonNullable<
    NonNullable<ReturnType<typeof getPlatformPreview>>["html"]
  >,
) =>
  Component.lazy("RegistryHtmlPreview", () =>
    preview().then(({ Preview }) => Preview),
  );

const htmlPreviewFor = (page: typeof DocsPageSchema.Type) => {
  const preview = getPlatformPreview(page.itemExamples)?.html;
  if (!preview) return undefined;
  let component = htmlPreviews.get(page.slug);
  if (!component) {
    component = makeHtmlPreview(preview);
    htmlPreviews.set(page.slug, component);
  }
  return component;
};

export const preloadSiteDocsPreview = (
  page: typeof DocsPageSchema.Type,
  preferences: typeof Preferences.Type,
) => {
  const platform = selectPreviewPlatform(
    getPlatformPreview(page.itemExamples),
    preferences.platform,
  );
  if (platform !== "html") return Effect.void;

  const preview = htmlPreviewFor(page);
  return preview
    ? Effect.promise(() => preview.preload().catch(() => undefined))
    : Effect.void;
};

export const SiteDocsView = Html.component({
  name: "SiteDocs",
  props: SiteDocsViewProps,
  model: Preferences,
  message: Message,
  events: Events,
})
  .make({
    init: ({ props }) => props.preferences,
    update: {
      PlatformSelected: ($, { platform }) =>
        Schema.is(Platform)(platform)
          ? $.evolve({ platform }).run(
              PersistPreference.make({ key: "platform", value: platform }).pipe(
                Command.asNoop,
              ),
            )
          : $.model,
      InstallationSelected: ($, { method }) =>
        $.evolve({ installation: method }).run(
          PersistPreference.make({ key: "installation", value: method }).pipe(
            Command.asNoop,
          ),
        ),
      Navigated: ($, { href }) => $.emit(Events.Navigate({ href })),
      UpdatedQuery: ($, { query }) => $.emit(Events.UpdatedQuery({ query })),
      LoadedPreferences: ($, { preferences }) => $.set(preferences),
    },
    view: (h, model) => {
      const { page, links, layout } = h.props;
      const { locale } = page;
      const options = { locale };
      const { itemExamples } = page;
      const preview = getPlatformPreview(itemExamples);
      const platform = selectPreviewPlatform(preview, model.platform);
      const HtmlPreview =
        platform === "html" ? htmlPreviewFor(page) : undefined;
      const markdown = (
        {
          document,
          codeBlocks,
          headingIds,
        }: Pick<MarkdownContentProps, "document" | "codeBlocks" | "headingIds">,
        key: string,
      ) =>
        MarkdownContent(h, {
          key: `${locale}/${page.slug}/${key}`,
          props: {
            document,
            codeBlocks,
            ...(headingIds && { headingIds }),
            locale,
            tabs: {
              platform,
              installation: model.installation,
              ...(preview && {
                previewLabel: m.registry_docs_preview({}, options),
                platformLabel: m.registry_docs_platform({}, options),
              }),
            },
          },
          onEmit: {
            PlatformSelected: Message.PlatformSelected,
            InstallationSelected: Message.InstallationSelected,
          },
          slots: {
            preview: h.div
              .onMount(PreviewQuery({ query: h.props.search }))
              .children(
                HtmlPreview
                  ? h.div
                      .attrs({
                        "data-live-preview": "",
                        "aria-busy": "false",
                      })
                      .class(
                        "registry-example-preview bg-background rounded-lg border p-5 sm:p-8",
                      )
                      .children(
                        HtmlPreview(h, {
                          props: {},
                          fallback: (result) =>
                            h.p
                              .attr(
                                "role",
                                result._tag === "Failure" ? "alert" : "status",
                              )
                              .children(
                                result._tag === "Failure"
                                  ? m.support_preview_load_failed({}, options)
                                  : m.page_loading({}, options),
                              ),
                        }),
                      )
                  : platform === "react" &&
                      itemExamples &&
                      ReactIsland(h, {
                        component: RegistryReactPreview,
                        props: { locale, examples: itemExamples },
                        locale,
                        hydrate: true,
                      }).key("react"),
              ),
          },
        });
      const assets =
        page.slug === "assets" ? assetsMarkdownSections(page) : undefined;
      const [intro, permissions, ownership] = assets ?? [];
      const moduleBrand = krakstackModules.find(
        ({ href }) => href === page.path,
      );
      return Docs(h, {
        props: {
          slug: page.slug,
          locale,
          initialData: { page, links },
          layout,
        },
        onEmit: { Selected: Message.Navigated },
        slots: {
          titleIcon:
            moduleBrand &&
            h.span
              .class("mr-3 inline-block size-[0.85em] align-[-0.08em]")
              .style({ color: moduleBrand.accent })
              .children(
                createLucideIcon(moduleBrand.icon)(h, {
                  className: "size-full",
                }),
              ),
          headerActions: h.div
            .onMount(LoadPreferences({}))
            .children(SiteAppearance(h, { props: { locale } })),
          markdown:
            intro !== undefined &&
            permissions !== undefined &&
            ownership !== undefined
              ? [
                  markdown(intro, "intro"),
                  AccessTable(h, { props: assetsAccessTable(locale) }),
                  markdown(permissions, "permissions"),
                  h.iframe
                    .attrs({
                      src: "/api/assets/docs",
                      title: page.title,
                      loading: "lazy",
                    })
                    .class(
                      "my-5 h-[min(72vh,52rem)] min-h-96 w-full rounded-lg border",
                    ),
                  markdown(ownership, "ownership"),
                ]
              : markdown(page, "article"),
        },
      });
    },
  })
  .pipe(Component.provide(docsBrowserDocumentLayer));
