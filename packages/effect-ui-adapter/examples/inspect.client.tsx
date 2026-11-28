import { MessageLog } from "@effect/ui";
import { DevTools } from "@effect/ui-devtools";
import { Context, Effect, Layer, type Scope } from "effect";
import type { ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";

export const mountComparedViews = (
  reactId: string,
  nativeId: string,
  renderReact: (log: MessageLog.MessageLog | undefined) => ReactNode,
  mountNative: (
    target: HTMLElement,
  ) => Effect.Effect<unknown, never, Scope.Scope>,
) =>
  Effect.runFork(
    Effect.scoped(
      Effect.gen(function* () {
        const react = document.getElementById(reactId);
        const native = document.getElementById(nativeId);
        if (!react || !native) return;

        const inspectReact = react.hasAttribute("data-inspected");
        const devTools = yield* Layer.build(DevTools.layer({ webMcp: false }));
        const log = inspectReact
          ? Context.get(devTools, MessageLog.MessageLog)
          : undefined;
        const root = hydrateRoot(react, renderReact(log));
        yield* Effect.addFinalizer(() => Effect.sync(() => root.unmount()));

        yield* mountNative(native).pipe(
          Effect.provideContext(inspectReact ? Context.empty() : devTools),
        );
        yield* Effect.never;
      }),
    ),
  );
