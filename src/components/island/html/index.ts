import { Effect, Predicate, Schema, Stream } from "effect";
import { Mount } from "effect/ui";
import type { ComponentType, ReactNode, createElement } from "react";
import { Html } from "effect/ui/html";
import { islandMessages } from "../index";
import type { IslandCopyProps } from "../schema";

type RenderReactContent = (create: typeof createElement) => ReactNode;

const ReactContent = Schema.declare<RenderReactContent>(
  (value): value is RenderReactContent => Predicate.isFunction(value),
).annotate({ identifier: "IslandReactContent" });

const HydratableIsland = Html.customElement({ tag: "krak-react-island" });

/** Register before Effect UI hydration so it preserves the React-owned DOM. */
export const registerReactIsland = () => {
  if (!customElements.get(HydratableIsland.tag)) {
    customElements.define(HydratableIsland.tag, class extends HTMLElement {});
  }
};

const MountReact = Mount.makeStream(
  "ReactIsland",
  {
    args: {
      render: ReactContent,
      loading: Schema.String,
      failed: Schema.String,
      hydrate: Schema.Boolean,
    },
  },
  (target: HTMLElement, initial, changes) =>
    Stream.unwrap(
      Effect.gen(function* () {
        const { createRoot, hydrateRoot } = yield* Effect.tryPromise(
          () => import("react-dom/client"),
        );
        const { createElement, startTransition, Suspense } =
          yield* Effect.tryPromise(() => import("react"));
        let failureMessage = initial.failed;
        const content = ({ render, loading }: typeof initial) =>
          createElement(
            Suspense,
            { fallback: createElement("p", { role: "status" }, loading) },
            render(createElement),
          );
        const hydrate = initial.hydrate && target.hasChildNodes();
        const root = yield* Effect.acquireRelease(
          Effect.sync(() => {
            const options = {
              onUncaughtError: () => {
                root.render(
                  createElement("p", { role: "alert" }, failureMessage),
                );
              },
            };
            return hydrate
              ? hydrateRoot(target, content(initial), options)
              : createRoot(target, options);
          }),
          (root) => Effect.sync(() => root.unmount()),
        );
        const renderContent = (args: typeof initial) => {
          failureMessage = args.failed;
          root.render(content(args));
        };
        if (!hydrate) yield* Effect.sync(() => renderContent(initial));
        return changes.pipe(
          Stream.tap((args) =>
            Effect.sync(() => {
              if (hydrate) startTransition(() => renderContent(args));
              else renderContent(args);
            }),
          ),
          Stream.drain,
        );
      }).pipe(
        Effect.catch((error) =>
          Effect.logError("Could not load React island", error).pipe(
            Effect.as(Stream.empty),
          ),
        ),
      ),
    ),
);

/** Render a React component in an Effect UI HTML view. */
export const ReactIsland = <Msg, Props extends object>(
  h: Html.H<Msg>,
  {
    component,
    props,
    hydrate = false,
    ...copy
  }: IslandCopyProps & {
    component: ComponentType<Props>;
    props: NoInfer<Props>;
    hydrate?: boolean;
  },
) =>
  (hydrate ? HydratableIsland(h) : h.div).onMount(
    MountReact({
      ...islandMessages(copy),
      hydrate,
      render: (create) => create(component, props),
    }),
  );
