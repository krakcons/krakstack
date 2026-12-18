import { Effect, Option, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Command, Head, Mount, Router, UiSchema } from "effect/ui";
import { Html, HtmlHead } from "effect/ui/html";
import { DataTableQuerySchema } from "@/components/data-table/schema";
import { Button } from "@/components/effectcn/button";
import { Loading } from "@/components/loading/html";
import { Preferences, SiteDocsView } from "@/components/site-docs-view";
import { siteDocsLayout } from "@/components/site-docs-layout";
import { m } from "@/paraglide/messages";
import { localizeHref } from "@/paraglide/runtime";
import { SiteRoute, docsRequest, routeLocale } from "@/router";
import { Brand } from "@/routes/brand";
import { Home } from "@/routes/home";
import { DocsDocument } from "@/services/docs/client";
import { DocsRequest } from "@/services/docs/schema";
import { krakstackTemplateHref } from "@/lib/krakstack-repositories";

const origin = "https://krakstack.net";
const Message = UiSchema.TaggedEnum({
  Routed: { route: SiteRoute },
  Navigate: { href: Schema.String, replace: Schema.optional(Schema.Boolean) },
  UpdatedQuery: { query: DataTableQuerySchema },
  RetryDocument: {},
});

const DocsRoutes = SiteRoute.subset(["Docs", "Article"]);
const FollowRedirect = Mount.make(
  "Site/FollowRedirect",
  { args: { href: Schema.String } },
  (_node: HTMLElement, { href }) =>
    Effect.succeed(Message.Navigate({ href, replace: true })),
);
const RetryDocument = Command.make(
  "Site/RetryDocument",
  { args: DocsRequest.fields },
  (input) => DocsDocument.invalidate(input),
);

export const SiteApp = Html.component({
  name: "RegistrySite",
  props: Schema.Struct({ route: SiteRoute, preferences: Preferences }),
  model: SiteRoute,
  message: Message,
  restore: false,
  queries: {
    document: { query: DocsDocument, args: ({ model }) => docsRequest(model) },
  },
}).make({
  init: ({ props }) => props.route,
  update: {
    Routed: ($, { route }) => $.set(route),
    Navigate: ($, { href, replace }) => {
      const route = SiteRoute.parse(href);
      const navigate = replace ? Router.replace : Router.push;
      return $.run(
        (Option.isSome(route) && route.value._tag !== "NotFound"
          ? navigate(SiteRoute, route.value)
          : Router.Load.make({ href })
        ).pipe(Command.asNoop),
      );
    },
    UpdatedQuery: ($, { query }) =>
      $.model._tag === "Article" || $.model._tag === "Docs"
        ? $.run(
            Router.patchSearch(DocsRoutes, $.model, query).pipe(Command.asNoop),
          )
        : $.model,
    RetryDocument: ($) => {
      const input = docsRequest($.model);
      return input
        ? $.run(RetryDocument.make(input).pipe(Command.asNoop))
        : $.model;
    },
  },
  subscriptions: ({ model }) => [
    Router.subscription(SiteRoute, model, (route) => Message.Routed({ route })),
  ],
  head: ({ model, queries }) => {
    const locale = routeLocale(model);
    const page = AsyncResult.isSuccess(queries.document)
      ? queries.document.value.page
      : undefined;
    return [
      HtmlHead.lang(locale),
      Head.title(page ? `${page.title} | KrakStack` : "KrakStack"),
      HtmlHead.link({
        rel: "icon",
        type: "image/svg+xml",
        href: docsRequest(model)
          ? "/brand/registry-favicon.svg"
          : "/favicon.svg",
      }),
      HtmlHead.meta({
        name: "description",
        content: page?.description ?? m.home_description({}, { locale }),
      }),
      ...(page
        ? [
            HtmlHead.link({
              rel: "canonical",
              href: `${origin}${localizeHref(page.path, { locale })}`,
            }),
          ]
        : []),
    ];
  },
  view: (h, route) => {
    const locale = routeLocale(route);
    if (route._tag === "Home")
      return Home(h, {
        props: { locale },
        onEmit: { Navigate: Message.Navigate },
      });
    if (route._tag === "Brand") return Brand(h, { props: { locale } });
    const result = h.queries.document;
    if (route._tag === "Article" || route._tag === "Docs") {
      if (route._tag === "Article" && route.params["*"] === "sites/template") {
        return h.main
          .class("mx-auto max-w-4xl p-8")
          .onMount(FollowRedirect({ href: krakstackTemplateHref }))
          .children(
            h.a
              .attr("href", krakstackTemplateHref)
              .children(m.krakstack_site_template_title()),
          );
      }
      if (AsyncResult.isFailure(result)) {
        return h.main.class("mx-auto max-w-4xl p-8").children(
          h.p
            .attr("role", "alert")
            .children(m.docs_load_failed({}, { locale })),
          Button(h, {
            variant: "outline",
            class: "mt-3",
            onPress: Message.RetryDocument(),
          }).children(m.docs_retry({}, { locale })),
        );
      }
      if (AsyncResult.isInitial(result)) {
        return Loading(h, {
          props: { locale, label: m.page_loading(), variant: "centered" },
        });
      }
      const { page, links, redirectTo } = result.value;
      if (redirectTo) {
        const href = localizeHref(redirectTo, { locale });
        return h.main
          .onMount(FollowRedirect({ href }))
          .children(
            h.a.attr("href", href).children(page?.title ?? m.home_nav_docs()),
          );
      }
      if (page) {
        return h.div.id("site-docs").children(
          SiteDocsView(h, {
            props: {
              page,
              links,
              search: route.search,
              preferences: h.props.preferences,
              layout: siteDocsLayout(page, links),
            },
            onEmit: {
              Navigate: Message.Navigate,
              UpdatedQuery: Message.UpdatedQuery,
            },
          }),
        );
      }
    }
    return h.main
      .class("mx-auto max-w-4xl p-8")
      .children(h.h1.children(m.docs_not_found({}, { locale })));
  },
});
