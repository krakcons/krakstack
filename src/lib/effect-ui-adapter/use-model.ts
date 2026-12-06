"use client";

import { MessageLog } from "effect/ui";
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
  type ModelRuntime,
  mountModel,
  type Snapshot,
} from "./model-runtime";

// null means the provider is still acquiring its log; undefined means no provider.
export const ModelMessageLogContext = createContext<
  MessageLog.MessageLog | null | undefined
>(undefined);

// Proof of concept for model-driven views, not a DOM host for Html mounts.
export const useModel = <
  Name extends string,
  Props extends object,
  Model,
  Msg,
  Events,
>(
  component: ModelComponent<Name, Props, Model, Msg, Events>,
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
      value: { model: component.init(props).model },
    };
    let snapshot: { component: typeof component; value: Snapshot<Model> } =
      initial;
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
      publish: (owner: typeof component, next: Snapshot<Model>) => {
        if (
          owner === snapshot.component &&
          "model" in snapshot.value &&
          "model" in next &&
          Object.is(snapshot.value.model, next.model)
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
      : { model: component.init(props).model };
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
  return { model: snapshot.model, send };
};
