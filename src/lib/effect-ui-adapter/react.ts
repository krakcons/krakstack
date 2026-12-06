"use client";

import { Equal } from "effect";
import {
  Component,
  MessageLog,
  type Query,
  type Subscription,
} from "effect/ui";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  type ModelComponent,
  type ModelOptions,
  type ModelQueries,
  type ModelRuntime,
  mountModel,
  querySnapshotView,
  type Snapshot,
} from "./model-runtime";

type QueryEntries<S, M> = {
  readonly [K in keyof S]: M[K & keyof M] extends Query.Query.Any
    ? Component.QueryMany<M[K & keyof M]>
    : S[K] extends Query.Query.Any
      ? Component.QueryOne<S[K]>
      : never;
};
type TagOf<Msg> = Msg extends { readonly _tag: infer Tag extends string }
  ? Tag
  : never;

/** Define an Effect UI model whose view is rendered in JSX. */
const component = <
  const Name extends string,
  Model,
  Msg,
  Props = {},
  Events = never,
  S = {},
  M = {},
  L = QueryEntries<S, M>,
>(
  options: Component.DefineOptions<
    Name,
    Model,
    Msg,
    Props,
    Events,
    S,
    M,
    L,
    never,
    never,
    {},
    {},
    {},
    never,
    never
  >,
) => {
  const definition = Component.define<
    Name,
    Model,
    Msg,
    Props,
    Events,
    S,
    M,
    L,
    never,
    never,
    never,
    {},
    {},
    {},
    never
  >(options);
  return {
    make: <
      Init extends Model | Component.InitStep<Model, Msg, Events, any> = Model,
      Update extends Model | Component.Step<Model, Msg, Events, any, L> = Model,
      Cases extends {
        readonly [Tag in TagOf<Msg>]:
          Model | Component.Step<Model, Msg, Events, any, L>;
      } = { readonly [Tag in TagOf<Msg>]: Model },
      Sub extends Subscription.Subscription<Msg, any> = never,
    >(behaviours: {
      readonly init: ($: Component.Init<Model, Msg, Events, Props>) => Init;
      readonly update:
        | ((
            $: Component.Update<Model, Msg, Events, Props, L>,
            msg: Msg,
          ) => Update)
        | {
            readonly [Tag in keyof Cases]: Tag extends TagOf<Msg>
              ? (
                  $: Component.Update<
                    Model,
                    Msg,
                    Events,
                    Props,
                    L,
                    Extract<Msg, { readonly _tag: Tag }>
                  >,
                  msg: Extract<Msg, { readonly _tag: Tag }>,
                ) => Cases[Tag]
              : never;
          };
      readonly subscriptions?: (
        $: Component.Current<Model, Props, ModelQueries<L>>,
      ) => ReadonlyArray<Sub | false | null | undefined>;
    }) => {
      return definition.make<
        Init,
        Update,
        Cases,
        ReturnType<typeof querySnapshotView>,
        Sub
      >({
        ...behaviours,
        // Match Effect UI's tagged update record without exposing its private helper types.
        update: behaviours.update as never,
        view: (h) =>
          querySnapshotView(h as { readonly queries?: Component.Results }),
      });
    },
  };
};

type KeyedEntry = { args: unknown; result: unknown; patched: boolean };

const sameQueryResult = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;
  // Effect UI opens a fresh array for keyed results on each paint.
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length)
    return false;
  const previous: readonly KeyedEntry[] = a;
  const next: readonly KeyedEntry[] = b;
  return previous.every((entry, index) => {
    const other = next[index]!;
    return (
      Equal.equals(entry.args, other.args) &&
      Object.is(entry.result, other.result) &&
      entry.patched === other.patched
    );
  });
};

const sameQueries = <Queries extends object>(
  a: Queries | undefined,
  b: Queries | undefined,
) => {
  if (Object.is(a, b)) return true;
  if (!a || !b || Object.keys(a).length !== Object.keys(b).length) return false;
  return Object.keys(a).every(
    (key) =>
      Object.hasOwn(b, key) &&
      sameQueryResult(Reflect.get(a, key), Reflect.get(b, key)),
  );
};

// null means the provider is still acquiring its log; undefined means no provider.
export const ModelMessageLogContext = createContext<
  MessageLog.MessageLog | null | undefined
>(undefined);

/** Mount an Effect UI model for a React view without mounting HTML. */
const useView = <
  Name extends string,
  Props extends object,
  Model,
  Msg,
  Events,
  Queries = {},
>(
  component: ModelComponent<Name, Props, Model, Msg, Events, Queries>,
  props: NoInfer<Props>,
  options: ModelOptions & { readonly onEmit?: (event: Events) => void } = {},
) => {
  const contextLog = useContext(ModelMessageLogContext);
  const messageLog =
    options.messageLog ??
    (contextLog === undefined ? MessageLog.noop : contextLog);
  const [store] = useState(() => {
    const initial = {
      component,
      value: { model: component.init(props).model, queries: undefined },
    };
    let snapshot: {
      component: typeof component;
      value: Snapshot<Model, Queries>;
    } = initial;
    const listeners = new Set<() => void>();
    return {
      subscribe: (listener: () => void) => {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
      getSnapshot: () => snapshot,
      getServerSnapshot: () => initial,
      publish: (owner: typeof component, next: Snapshot<Model, Queries>) => {
        if (
          owner === snapshot.component &&
          "model" in snapshot.value &&
          "model" in next &&
          Object.is(snapshot.value.model, next.model) &&
          sameQueries(snapshot.value.queries, next.queries)
        )
          return;
        if (
          owner === snapshot.component &&
          "error" in snapshot.value &&
          "error" in next &&
          snapshot.value.error === next.error
        )
          return;
        snapshot = { component: owner, value: next };
        listeners.forEach((listener) => listener());
      },
    };
  });
  const current = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );
  // The previous instance can still be mounted until React runs effect cleanup.
  const snapshot =
    current.component === component
      ? current.value
      : { model: component.init(props).model, queries: undefined };
  const committed = useRef(props);
  const onEmit = useRef(options.onEmit);
  const runtime = useRef<
    | {
        component: typeof component;
        mounted: ModelRuntime<Props, Msg>;
      }
    | undefined
  >(undefined);
  const send = useCallback(
    (message: Msg) => {
      if (runtime.current?.component === component)
        runtime.current.mounted.send(message);
    },
    [component],
  );

  useLayoutEffect(() => {
    onEmit.current = options.onEmit;
    committed.current = props;
    if (runtime.current?.component === component)
      runtime.current.mounted.setProps(props);
  }, [component, props, options.onEmit]);

  useEffect(() => {
    if (messageLog === null) return;
    const mounted = mountModel(
      component,
      committed.current,
      (snapshot) => store.publish(component, snapshot),
      messageLog,
      (event) => onEmit.current?.(event),
    );
    runtime.current = { component, mounted };
    return () => {
      runtime.current = undefined;
      mounted.dispose();
    };
  }, [component, messageLog, store]);

  if ("error" in snapshot) throw snapshot.error;
  return { model: snapshot.model, queries: snapshot.queries, send };
};

/** Create a binding once, forwarding command calls to the latest committed host callback. */
const useCommandBinding = <Args extends unknown[], Result, Binding>(
  callback: (...args: Args) => Result,
  bind: (run: (...args: Args) => Result) => Binding,
): Binding => {
  const current = useRef(callback);
  useLayoutEffect(() => {
    current.current = callback;
  }, [callback]);
  const [binding] = useState(() => bind((...args) => current.current(...args)));
  return binding;
};

/** The React host for Effect UI components. */
export const React = { component, useCommandBinding, useView } as const;
