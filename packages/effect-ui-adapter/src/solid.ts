import { MessageLog } from "effect/ui";
import {
  createEffect,
  createSignal,
  onCleanup,
  onMount,
  untrack,
} from "solid-js";
import {
  type ModelComponent,
  type ModelOptions,
  type ModelRuntime,
  mountModel,
  type Snapshot,
} from "../../../src/lib/effect-ui-adapter/model-runtime";

export const useModel = <Name extends string, Props extends object, Model, Msg>(
  component: ModelComponent<Name, Props, Model, Msg>,
  props: () => NoInfer<Props>,
  { messageLog = MessageLog.noop }: ModelOptions = {},
) => {
  const [snapshot, setSnapshot] = createSignal<Snapshot<Model>>({
    model: component.init(untrack(props)).model,
  });
  let runtime: ModelRuntime<Props, Msg> | undefined;
  onMount(() => {
    const mounted = mountModel(component, props(), setSnapshot, messageLog);
    runtime = mounted;
    onCleanup(() => {
      runtime = undefined;
      mounted.dispose();
    });
    createEffect(() => {
      const next = props();
      untrack(() => mounted.setProps(next));
    });
  });

  return {
    model: () => {
      const current = snapshot();
      if ("error" in current) throw current.error;
      return current.model;
    },
    send: (message: Msg) => runtime?.send(message),
  };
};
