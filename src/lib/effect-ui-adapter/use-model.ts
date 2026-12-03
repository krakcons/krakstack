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
    const initial = { model: component.init(props).model };
    let snapshot: Snapshot<Model> = initial;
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
      publish: (next: Snapshot<Model>) => {
        if (
          "model" in snapshot &&
          "model" in next &&
          Object.is(snapshot.model, next.model)
        )
          return;
        if (
          "error" in snapshot &&
          "error" in next &&
          snapshot.error === next.error
        )
          return;
        snapshot = next;
        listeners.forEach((listener) => listener());
      },
    };
  });
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );
  const committed = useRef(props);
  const onEmit = useRef(options.onEmit);
  const runtime = useRef<ModelRuntime<Props, Msg> | undefined>(undefined);
  const send = useCallback(
    (message: Msg) => runtime.current?.send(message),
    [],
  );

  useLayoutEffect(() => {
    onEmit.current = options.onEmit;
    committed.current = props;
    runtime.current?.setProps(props);
  }, [props, options.onEmit]);

  useEffect(() => {
    if (messageLog === null) return;
    const mounted = mountModel(
      component,
      committed.current,
      store.publish,
      messageLog,
      (event) => onEmit.current?.(event),
    );
    runtime.current = mounted;
    return () => {
      runtime.current = undefined;
      mounted.dispose();
    };
  }, [component, messageLog, store]);

  if ("error" in snapshot) throw snapshot.error;
  return { model: snapshot.model, send };
};
