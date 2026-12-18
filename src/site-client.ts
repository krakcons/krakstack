import { Effect, Layer, Schema } from "effect";
import { Router } from "effect/ui";
import { BrowserRouter, HtmlHydrate } from "effect/ui/html";
import { KrakStackSiteApiClient } from "@/api-client";
import { siteBrowserTelemetry } from "@/lib/browser-telemetry";
import { registerReactIsland } from "@/components/island/html";
import { getRegistryTabPreferences } from "@/lib/registry-tab-preferences";
import { SiteRoute } from "@/router";
import { DocsApiClient, DocsDocument } from "@/services/docs/client";
import { SiteApp } from "@/site-app";

const State = Schema.fromJsonString(
  Schema.Record(Schema.String, Schema.Unknown),
);
const siteDocsDocumentLayer = DocsDocument.layer.pipe(
  Layer.provide(Layer.effect(DocsApiClient, KrakStackSiteApiClient)),
  Layer.provide(KrakStackSiteApiClient.layer()),
);

const mount = Effect.gen(function* () {
  const element = document.getElementById("app");
  const rawState = document.querySelector(
    'script#state[type="application/json"]',
  )?.textContent;
  if (!element || !rawState) return;
  registerReactIsland();
  const state = yield* Schema.decodeUnknownEffect(State)(rawState);
  const props = Router.props(SiteRoute).pipe(
    Effect.map(({ route }) => ({
      route,
      preferences: getRegistryTabPreferences(document.cookie),
    })),
  );
  const ui = HtmlHydrate.hydrate(SiteApp, props, element, state).pipe(
    Layer.provide([
      BrowserRouter.layer({ routes: SiteRoute, restore: false }),
      siteDocsDocumentLayer,
    ]),
  );
  const inspector = import.meta.env.DEV
    ? (yield* Effect.promise(
        () => import("@effect/ui-devtools"),
      )).DevTools.layer({ server: "http://127.0.0.1:4774" })
    : Layer.empty;
  return yield* Layer.launch(
    Layer.merge(ui.pipe(Layer.provide(inspector)), siteBrowserTelemetry),
  );
});

Effect.runFork(mount.pipe(Effect.tapCause(Effect.logError)));
