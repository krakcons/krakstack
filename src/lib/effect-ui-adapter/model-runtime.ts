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
> = Component.Members<Name, Props, Model, Msg, Events, never, Html.Elements>;

export type Snapshot<Model> =
  { readonly model: Model } | { readonly error: Error };

export interface ModelOptions {
  readonly messageLog?: MessageLog.MessageLog | undefined;
}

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
>(
  component: ModelComponent<Name, Props, Model, Msg, Events>,
  props: Props,
  publishSnapshot: (snapshot: Snapshot<Model>) => void,
  messageLog: MessageLog.MessageLog,
  onEmit?: (event: Events) => void,
): ModelRuntime<Props, Msg> => {
  let currentProps = props;
  let root: Renderer.Root<Model, Msg, Props> | undefined;
  let active = true;
  let failure: Error | undefined;
  const publish = () => {
    if (!active) return;
    if (failure) {
      publishSnapshot({ error: failure });
      return;
    }
    const current = root?.model();
    if (current !== undefined) publishSnapshot({ model: current });
  };
  const fiber = Effect.runFork(
    Effect.scoped(
      Effect.gen(function* () {
        const mounted = yield* Renderer.mount(
          component,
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
