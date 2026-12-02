import { Effect, Exit, Scope } from "effect";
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
  const close = () => Effect.runPromise(Scope.close(scope, Exit.void));
  try {
    await Effect.runPromise(
      mount.pipe(
        Effect.flatMap((root) => root.adopted),
        Scope.provide(scope),
      ),
      { signal },
    );
    return () => {
      void close();
    };
  } catch (error) {
    await close();
    throw error;
  }
};
