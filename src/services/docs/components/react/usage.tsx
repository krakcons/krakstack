import { NodeFileSystem } from "@effect/platform-node";
import { Docs as DocsService } from "@krak-stack/registry/docs";
import { DocsApiGroup, type DocsRequest } from "@krak-stack/registry/docs/api";
import { Docs } from "@krak-stack/registry/docs/react";
import { Effect, Layer, ManagedRuntime } from "effect";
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

// Call this in the host's SSR loader. Return a 404 if page is missing and
// redirect to redirectTo when an article has moved.
export const loadDocument = (request: typeof DocsRequest.Type) =>
  runtime.runPromise(
    DocsService.use((docs) => docs.document(request.locale, request.slug)),
  );

export const Documentation = ({
  initialData,
}: {
  initialData: Awaited<ReturnType<typeof loadDocument>>;
}) => {
  return (
    <Docs
      slug={initialData.page?.slug}
      locale={initialData.page?.locale}
      initialData={initialData}
      options={{
        brand: { href: "/", label: "Example" },
      }}
      messages={{ sections: { guides: "Guides" } }}
    />
  );
};
