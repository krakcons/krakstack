import { Effect, Fiber, type Scope } from "effect";
import type { Component } from "effect/ui";
import { BrowserHost, type Html } from "effect/ui/html";

export const runHtmlPreview = <A>(
  mount: Effect.Effect<A, never, Scope.Scope>,
) => {
  const fiber = Effect.runFork(
    mount.pipe(Effect.andThen(Effect.never), Effect.scoped),
  );
  return () => {
    Effect.runFork(Fiber.interrupt(fiber));
  };
};

export const mountHtmlPreview = <Model, Msg>(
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
) =>
  runHtmlPreview(BrowserHost.mountEffect(preview, {}, target, { head: false }));
