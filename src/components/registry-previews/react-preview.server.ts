import { Effect } from "effect";
import { createElement, Suspense } from "react";
import { renderToString } from "react-dom/server";
import type { DocsLocale } from "@/services/docs/schema";
import type { getPlatformPreview } from "./platform-preview";
import { RegistryReactPreviewContent } from "./react-preview";

type LoadReactPreview = NonNullable<
  NonNullable<ReturnType<typeof getPlatformPreview>>["react"]
>;

export const renderReactPreview = Effect.fnUntraced(function* (
  load: LoadReactPreview,
  locale: typeof DocsLocale.Type,
) {
  const Preview = yield* Effect.tryPromise(load);
  return yield* Effect.try(() =>
    renderToString(
      createElement(
        Suspense,
        null,
        createElement(RegistryReactPreviewContent, {
          locale,
          preview: createElement(Preview),
        }),
      ),
    ),
  );
});
