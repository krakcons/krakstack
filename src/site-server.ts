/// <reference types="effect/ui/html/HtmlServerViteDocument" />
import { NodeFileSystem } from "@effect/platform-node";
import { Config, Effect, Layer, Option } from "effect";
import {
  HttpEffect,
  HttpRouter,
  HttpServer,
  HttpServerRequest,
  HttpServerResponse,
} from "effect/http";
import { Router } from "effect/ui";
import { HtmlServer } from "effect/ui/html";
import { document } from "virtual:effect/ui/document";
import { centerActiveSidebarLink } from "@/components/sidebar-layout";
import {
  getPlatformPreview,
  selectPreviewPlatform,
} from "@/components/registry-previews/platform-preview";
import { preloadSiteDocsPreview } from "@/components/site-docs-view";
import { appLayer } from "@/lib/api-handler";
import { assetsReferenceLayer } from "@/lib/assets-reference.server";
import {
  EmailRenderInput,
  EmailRenderResult,
} from "@/lib/email-document/schema";
import { getRegistryTabPreferences } from "@/lib/registry-tab-preferences";
import { krakstackTemplateHref } from "@/lib/krakstack-repositories";
import { localizeHref, localizeUrl, type Locale } from "@/paraglide/runtime";
import { paraglideMiddleware } from "@/paraglide/server";
import { docsRequest, SiteRoute } from "@/router";
import { llms } from "@/routes/llms";
import { sitemap } from "@/routes/sitemap";
import { Docs } from "@/services/docs";
import { DocsDocument } from "@/services/docs/client";
import { DocsDocumentSchema } from "@/services/docs/schema";
import { SiteApp } from "@/site-app";

const sidebarScript = `<script>requestAnimationFrame(
  (${centerActiveSidebarLink.toString()}).bind(null,
    document.querySelector('#site-docs [data-slot="sidebar-content"]')
  )
)</script>`;

const renderPage = Effect.fnUntraced(function* (
  request: Request,
  locale: Locale,
  docs: Docs["Service"],
) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/"))
    return HttpServerResponse.empty({ status: 404 });

  const localized = localizeUrl(url, { locale });
  if (localized.pathname !== url.pathname)
    return HttpServerResponse.redirect(localized, { status: 307 });

  const href = `${url.pathname}${url.search}`;
  const resolved = SiteRoute.parse(href);
  if (Option.isNone(resolved)) return HttpServerResponse.empty({ status: 404 });

  const route = resolved.value;
  const input = docsRequest(route);
  if (input?.slug === "sites/template")
    return HttpServerResponse.redirect(krakstackTemplateHref, { status: 301 });

  const result: typeof DocsDocumentSchema.Type = input
    ? yield* docs.document(input.locale, input.slug)
    : { links: [] };
  if (result.redirectTo)
    return HttpServerResponse.redirect(
      new URL(localizeHref(result.redirectTo, { locale }), url),
      { status: 301 },
    );

  const preferences = getRegistryTabPreferences(
    request.headers.get("cookie") ?? "",
  );
  if (result.page) yield* preloadSiteDocsPreview(result.page, preferences);

  const rendered = yield* HtmlServer.renderToHtml(SiteApp, {
    route,
    preferences,
  }).pipe(
    Effect.provide([
      DocsDocument.toLayer(() => Effect.succeed(result)),
      Router.static({ routes: SiteRoute, url: href }),
    ]),
  );
  const html = document(rendered).replace(
    "<!--sidebar-scroll-->",
    sidebarScript,
  );
  const previews = getPlatformPreview(result.page?.itemExamples);
  const reactPreview = previews?.react;
  const previewHtml =
    reactPreview &&
    selectPreviewPlatform(previews, preferences.platform) === "react"
      ? yield* Effect.tryPromise(
          () => import("@/components/registry-previews/react-preview.server"),
        ).pipe(
          Effect.flatMap(({ renderReactPreview }) =>
            renderReactPreview(reactPreview, locale),
          ),
          Effect.tapError((error) =>
            Effect.logWarning("Could not render the React preview", error),
          ),
          Effect.orElseSucceed(() => ""),
        )
      : "";
  const pageHtml = previewHtml
    ? html.replace(
        /(<krak-react-island\b[^>]*>)(<\/krak-react-island>)/,
        (_, start, end) => `${start}${previewHtml}${end}`,
      )
    : html;
  return HttpServerResponse.text(pageHtml, {
    contentType: "text/html; charset=utf-8",
    status: route._tag === "NotFound" || (input && !result.page) ? 404 : 200,
    headers: input ? { "cache-control": "private, no-store" } : undefined,
  });
});

const Pages = HttpRouter.use(
  Effect.fnUntraced(function* (router) {
    const docs = yield* Docs;
    yield* router.add("GET", "/sitemap.xml", sitemap(docs));
    yield* router.add("GET", "/llms.txt", llms);
    yield* router.add(
      "GET",
      "*",
      Effect.gen(function* () {
        const context = yield* Effect.context();
        // Run the renderer inside Paraglide's request-local locale context.
        return yield* HttpEffect.fromWebHandler((request) =>
          paraglideMiddleware(request, ({ locale }) =>
            Effect.runPromiseWith(context)(
              renderPage(request, locale, docs).pipe(
                Effect.map((response) => HttpServerResponse.toWeb(response)),
              ),
              { signal: request.signal },
            ),
          ),
        );
      }),
    );
  }),
);

const EmailPreview = HttpRouter.add(
  "POST",
  "/api/registry/email-preview",
  Effect.gen(function* () {
    const input = yield* HttpServerRequest.schemaBodyJson(
      EmailRenderInput,
    ).pipe(Effect.option);
    if (Option.isNone(input)) return HttpServerResponse.empty({ status: 400 });

    const { renderEmailDocument } = yield* Effect.promise(
      () => import("@/lib/email-document/render"),
    );
    return yield* HttpServerResponse.schemaJson(EmailRenderResult)(
      yield* renderEmailDocument(input.value),
    );
  }).pipe(
    Effect.catchTag("EmailDocumentRenderError", (error) =>
      error.reason === "render-failed"
        ? Effect.fail(error)
        : Effect.succeed(HttpServerResponse.empty({ status: 400 })),
    ),
  ),
);

export default Layer.mergeAll(
  appLayer,
  assetsReferenceLayer,
  Pages,
  EmailPreview,
).pipe(
  Layer.provide(
    Docs.layer({
      contentDir: import.meta.env.PROD
        ? "dist/client/content"
        : "public/content",
      cache: import.meta.env.PROD,
    }).pipe(Layer.provide(NodeFileSystem.layer)),
  ),
  Layer.provide(HttpServer.layerServices),
);

export const prerender = Config.String("TEST_PRERENDER").pipe(
  Config.withDefault("0"),
  Effect.map((enabled) => (enabled === "1" ? ["/fr/docs"] : [])),
);
