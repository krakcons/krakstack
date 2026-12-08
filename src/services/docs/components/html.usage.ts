import { NodeFileSystem } from "@effect/platform-node";
import { Docs as DocsService } from "@krak-stack/registry/docs";
import { DocsApiGroup } from "@krak-stack/registry/docs/api";
import { docsBrowserDocumentLayer } from "@krak-stack/registry/docs/client";
import { Docs } from "@krak-stack/registry/docs/html";
import { Effect, Layer, Option, Schema } from "effect";
import { HttpServer } from "effect/http";
import { HttpApi, HttpApiBuilder, HttpApiScalar } from "effect/http-api";
import { Route } from "effect/ui";
import { Command, Router, UiSchema } from "effect/ui";
import { BrowserRouter, Html, HtmlHydrate, HtmlServer } from "effect/ui/html";
import { layerHttp } from "effect/ui/html/HtmlServerHttp";

// public/content/en/getting-started.md
// ---
// title: Getting started
// description: Learn how to use the application.
// section: guides
// order: 1
// ---
// Welcome to the documentation.

// app.ts — shared by the server and browser.
const routes = Route.union({ Docs: Route.make("/docs/*") });
const RouteState = Schema.Struct({ route: routes });
const Message = UiSchema.TaggedEnum({
  RouteChanged: { route: routes },
  Navigate: { href: Schema.String },
});

const App = Html.component({
  name: "DocsExample",
  props: RouteState,
  model: RouteState,
  message: Message,
}).make({
  init: ($) => $.set({ route: $.props.route }),
  update: {
    RouteChanged: ($, { route }) => $.set({ route }),
    Navigate: ($, { href }) => {
      const target = routes.parse(href);
      return Option.isSome(target)
        ? $.run(Router.push(routes, target.value).pipe(Command.asNoop))
        : $.model;
    },
  },
  subscriptions: ({ model }) => [
    Router.subscription(routes, model.route, (route) =>
      Message.RouteChanged({ route }),
    ),
  ],
  view: (h, { route }) =>
    Docs(h, {
      props: {
        slug: route.params["*"] || undefined,
        locale: "en",
        messages: { sections: { guides: "Guides" } },
      },
      onEmit: { Selected: Message.Navigate },
    }),
});

// server.ts — template includes <div id="app"><!--app-html--></div>
// and the browser entry. Mount this layer in the application's HTTP router
// for request-time SSR. Missing articles render the Docs not-found message;
// to send HTTP 404s or article alias redirects, handle docs.document() in
// your page handler before rendering.
const Api = HttpApi.make("ExampleApi").add(DocsApiGroup).prefix("/api");
const apiLayer = HttpApiBuilder.layer(Api).pipe(
  Layer.provide(HttpApiBuilder.group(Api, "docs", DocsService.apiHandlers)),
);

export const docsRoutes = (template: string) =>
  Layer.mergeAll(
    apiLayer,
    HttpApiScalar.layer(Api, { path: "/api/docs" }),
    layerHttp(App, {
      routes,
      document: (page) => HtmlServer.document(template, page),
    }).pipe(Layer.provide(DocsService.documentQueryLayer)),
  ).pipe(
    Layer.provide(DocsService.layer({ contentDir: "public/content" })),
    Layer.provide(NodeFileSystem.layer),
    Layer.provide(HttpServer.layerServices),
  );

// browser.ts — call hydrateDocs() from the browser entry.
const stateSchema = Schema.fromJsonString(
  Schema.Record(Schema.String, Schema.Unknown),
);

export const hydrateDocs = () => {
  const root = document.getElementById("app");
  const serialized = document.getElementById("state")?.textContent;
  if (!root || !serialized) return;
  const state = Schema.decodeUnknownSync(stateSchema)(serialized);
  return HtmlHydrate.hydrate(App, Router.props(routes), root, state).pipe(
    Layer.provide([BrowserRouter.layer({ routes }), docsBrowserDocumentLayer]),
    Layer.launch,
    Effect.runFork,
  );
};
