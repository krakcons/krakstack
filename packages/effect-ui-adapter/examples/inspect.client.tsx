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
  extra?: {
    readonly id: string;
    readonly mount: (
      target: HTMLElement,
      log: MessageLog.MessageLog | undefined,
    ) => () => void;
  },
) =>
  Effect.runFork(
    Effect.scoped(
      Effect.gen(function* () {
        const react = document.getElementById(reactId);
        const native = document.getElementById(nativeId);
        if (!react || !native) return;

        const inspectReact = react.hasAttribute("data-inspected");
        const extraTarget = extra && document.getElementById(extra.id);
        const inspectExtra =
          !!extraTarget && extraTarget.hasAttribute("data-inspected");
        const devTools = yield* Layer.build(DevTools.layer({ webMcp: false }));
        const log = Context.get(devTools, MessageLog.MessageLog);
        const root = hydrateRoot(
          react,
          renderReact(inspectReact ? log : undefined),
        );
        yield* Effect.addFinalizer(() => Effect.sync(() => root.unmount()));

        if (extra && extraTarget) {
          const unmount = extra.mount(
            extraTarget,
            inspectExtra ? log : undefined,
          );
          yield* Effect.addFinalizer(() => Effect.sync(unmount));
        }

        yield* mountNative(native).pipe(
          Effect.provideContext(
            inspectReact || inspectExtra ? Context.empty() : devTools,
          ),
        );
        yield* Effect.never;
      }),
    ),
  );
