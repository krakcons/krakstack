import { NodeFileSystem } from "@effect/platform-node";
import { Docs as DocsService } from "@krak-stack/registry/docs";
import { DocsApiGroup, DocsRequest } from "@krak-stack/registry/docs/api";
import { Docs } from "@krak-stack/registry/docs/react";
import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Effect, Layer, ManagedRuntime, Schema } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { HttpApi, HttpApiBuilder, HttpApiScalar } from "effect/http-api";

// public/content/en/getting-started.md
// ---
// title: Getting started
// description: Learn how to use the application.
// section: guides
// order: 1
// ---
// Welcome to the documentation.

// api.ts — add DocsApiGroup to the application's root API before prefixing it.
const Api = HttpApi.make("ExampleApi").add(DocsApiGroup).prefix("/api");

// docs.server.ts — share the service between the API and SSR loader.
const docsLayer = DocsService.layer({
  contentDir: "public/content",
}).pipe(Layer.provide(NodeFileSystem.layer));
const runtime = ManagedRuntime.make(docsLayer);

const docsHandlers = HttpApiBuilder.group(
  Api,
  "docs",
  DocsService.apiHandlers,
).pipe(
  Layer.provide(
    Layer.effect(
      DocsService,
      Effect.promise(() => runtime.runPromise(DocsService)),
    ),
  ),
);

// Mount the application's handler for /api/*.
export const api = HttpRouter.toWebHandler(
  Layer.merge(
    HttpApiBuilder.layer(Api).pipe(Layer.provide(docsHandlers)),
    HttpApiScalar.layer(Api, { path: "/api/docs" }),
  ).pipe(Layer.provide(HttpServer.layerServices)),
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
      messages={{ sections: { guides: "Guides" } }}
    />
  );
}
