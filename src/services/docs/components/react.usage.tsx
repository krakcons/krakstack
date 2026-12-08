import { NodeFileSystem } from "@effect/platform-node";
import { Docs as DocsService } from "@krak-stack/registry/docs";
import { DocsRequest } from "@krak-stack/registry/docs/api";
import { Docs } from "@krak-stack/registry/docs/react";
import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Effect, Layer, ManagedRuntime, Schema } from "effect";
import { HttpRouter, HttpServer } from "effect/http";

// public/content/en/getting-started.md
// ---
// title: Getting started
// description: Learn how to use the application.
// section: guides
// order: 1
// ---
// Welcome to the documentation.

// docs.server.ts — mount docsApi.handler(request) for GET /api/docs/*.
const docsLayer = DocsService.layer({
  contentDir: "public/content",
}).pipe(Layer.provide(NodeFileSystem.layer));
const runtime = ManagedRuntime.make(docsLayer);

export const docsApi = HttpRouter.toWebHandler(
  DocsService.apiLayer().pipe(
    Layer.provide(
      Layer.effect(
        DocsService,
        Effect.promise(() => runtime.runPromise(DocsService)),
      ),
    ),
    Layer.provide(HttpServer.layerServices),
  ),
);

// docs.$.tsx — the loader supplies the article for SSR and hydration.
const loadDocument = createServerFn({ method: "GET" })
  .validator(Schema.toStandardSchemaV1(DocsRequest))
  .handler(({ data }) =>
    runtime.runPromise(
      DocsService.use((docs) => docs.document(data.locale, data.slug)),
    ),
  );

export const Route = createFileRoute("/docs/$")({
  loader: async ({ params }) => {
    const slug = params._splat || undefined;
    const { page, links, redirectTo } = await loadDocument({
      data: { locale: "en", ...(slug && { slug }) },
    });
    if (!page) throw notFound();
    if (redirectTo) {
      throw redirect({ href: redirectTo, statusCode: 301 });
    }
    return { page, links };
  },
  component: Documentation,
});

function Documentation() {
  const initialData = Route.useLoaderData();
  return (
    <Docs
      slug={initialData.page.slug}
      locale={initialData.page.locale}
      initialData={initialData}
      options={{
        brand: { href: "/", label: "Example" },
      }}
      messages={{ source: "View Markdown", sections: { guides: "Guides" } }}
    />
  );
}
