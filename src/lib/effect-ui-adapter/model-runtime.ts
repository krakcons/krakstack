import { type Component, MessageLog, Renderer, View } from "effect/ui";
import { BrowserHost, Html } from "effect/ui/html";
import { Cause, Effect, Fiber } from "effect";

interface Node {
  parent?: Node;
  children: Node[];
}

const node = (): Node => ({ children: [] });

export type ModelComponent<
  Name extends string,
  Props extends object,
  Model,
  Msg,
  Events = never,
  Queries = {},
> = Component.Members<
  Name,
  Props,
  Model,
  Msg,
  Events,
  never,
  Html.Elements,
  Queries
>;

export type ModelQueries<Queries> = {
  readonly [Name in keyof Queries]: Component.QueryResultOf<Queries[Name]>;
};

export type Snapshot<Model, Queries> =
  | {
      readonly model: Model;
      readonly queries: ModelQueries<Queries> | undefined;
    }
  | { readonly error: Error };

export interface ModelOptions {
  readonly messageLog?: MessageLog.MessageLog | undefined;
}

const queryViews = new WeakMap<object, Component.Results>();

/** A model-only view that exposes its Effect UI queries to the React adapter. */
export const querySnapshotView = (h: {
  readonly queries?: Component.Results;
}) => {
  const view = View.text("");
  if (h.queries === undefined) return view;
  const queries: Record<string, unknown> = Object.create(null);
  // Effect UI exposes query names as enumerable getters on the view helper.
  for (const name in h.queries) queries[name] = h.queries[name];
  queryViews.set(view, queries);
  return view;
};

// Only retain node positions for the Effect UI renderer. JSX owns the DOM.
const modelHost = (commit: () => void): Renderer.Host<Node> => {
  const remove = (child: Node) => {
    if (!child.parent) return;
    child.parent.children.splice(child.parent.children.indexOf(child), 1);
    delete child.parent;
  };
  return {
    createElement: node,
    createText: node,
    setText: () => {},
    setAttr: () => {},
    setProp: () => {},
    setEvents: () => {},
    insertBefore: (parent, child, before) => {
      if (child === before) return;
      remove(child);
      const index = before
        ? parent.children.indexOf(before)
        : parent.children.length;
      parent.children.splice(index, 0, child);
      child.parent = parent;
    },
    remove,
    parentOf: (child) => child.parent,
    nextOf: (child) =>
      child.parent?.children[child.parent.children.indexOf(child) + 1],
    elements: ["html"],
    controlled: new Set(),
    runsMounts: false,
    commit,
  };
};

export interface ModelRuntime<Props, Msg> {
  readonly send: (message: Msg) => void;
  readonly setProps: (props: Props) => void;
  readonly dispose: () => void;
}

export const mountModel = <
  Name extends string,
  Props extends object,
  Model,
  Msg,
  Events,
  Queries,
>(
  component: ModelComponent<Name, Props, Model, Msg, Events, Queries>,
  props: Props,
  publishSnapshot: (snapshot: Snapshot<Model, Queries>) => void,
  messageLog: MessageLog.MessageLog,
  onEmit?: (event: Events) => void,
): ModelRuntime<Props, Msg> => {
  let currentProps = props;
  let root: Renderer.Root<Model, Msg, Props> | undefined;
  let active = true;
  let failure: Error | undefined;
  let queries: ModelQueries<Queries> | undefined;
  const view: typeof component.view = (...args) => {
    const node = component.view(...args);
    // The view is built with the same query helper as an HTML renderer.
    queries = queryViews.get(node) as ModelQueries<Queries> | undefined;
    return node;
  };
  const observed = new Proxy(component, {
    get: (target, property, receiver) =>
      property === "view" ? view : Reflect.get(target, property, receiver),
  });
  const publish = () => {
    if (!active) return;
    if (failure) {
      publishSnapshot({ error: failure });
      return;
    }
    const model = root?.model();
    if (model !== undefined) publishSnapshot({ model, queries });
  };
  const fiber = Effect.runFork(
    Effect.scoped(
      Effect.gen(function* () {
        const mounted = yield* Renderer.mount(
          observed,
          Effect.succeed(props),
          node(),
          {
            head: false,
            onEmit,
            fallback: ({ cause }) => {
              failure = new Error("Effect UI root failed", {
                cause: Cause.squash(cause),
              });
              return View.text("");
            },
          },
        );
        if (!active) return;
        root = mounted;
        if (props !== currentProps) mounted.setProps(currentProps);
        publish();
        return yield* Effect.never;
      }).pipe(
        Effect.provide(Renderer.layer(modelHost(publish))),
        Effect.provideService(Html.Host, BrowserHost.htmlHost),
        Effect.provideService(MessageLog.MessageLog, messageLog),
      ),
    ),
  );
  return {
    send: (message) => {
      root?.send(message);
      publish();
    },
    setProps: (next) => {
      currentProps = next;
      root?.setProps(next);
    },
    dispose: () => {
      active = false;
      root = undefined;
      Effect.runFork(Fiber.interrupt(fiber));
    },
  };
};
