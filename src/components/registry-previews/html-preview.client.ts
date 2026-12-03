import { Effect, Exit, Layer, Scope } from "effect";
import type { Component, Renderer } from "effect/ui";
import { BrowserHost, HtmlHydrate, type Html } from "effect/ui/html";

export const mountHtmlPreview = async <Model, Msg>(
  preview: Component.Members<
    string,
    {},
    Model,
    Msg,
    never,
    never,
    Html.Elements
  >,
  target: HTMLElement,
  signal: AbortSignal,
  state?: Renderer.State,
) => {
  const scope = Scope.makeUnsafe();
  const mount = state
    ? HtmlHydrate.hydrateEffect(preview, {}, target, state, { head: false })
    : Effect.sync(() => target.replaceChildren()).pipe(
        Effect.andThen(
          BrowserHost.mountEffect(preview, {}, target, { head: false }),
        ),
      );
  const adopted = mount.pipe(Effect.flatMap((root) => root.adopted));
  const close = () => Effect.runPromise(Scope.close(scope, Exit.void));
  try {
    const run = import.meta.env.DEV
      ? Effect.gen(function* () {
          const { DevTools } = yield* Effect.promise(
            () => import("@effect/ui-devtools"),
          );
          // Keep the inspector alive until the preview unmounts, not just until adoption.
          const inspector = yield* Layer.buildWithScope(
            DevTools.layer({ server: "http://127.0.0.1:4774", webMcp: false }),
            scope,
          );
          yield* Effect.provide(adopted, inspector);
        })
      : adopted;
    await Effect.runPromise(Scope.provide(run, scope), { signal });
    return () => {
      void close();
    };
  } catch (error) {
    await close();
    throw error;
  }
};
