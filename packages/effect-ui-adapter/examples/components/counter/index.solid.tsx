/** @jsxImportSource solid-js */
import type { MessageLog } from "@effect/ui";
import { useModel } from "@krak-stack/effect-ui-adapter/solid";
import { CounterMessage, type CounterProps } from "./index.ts";
import { Counter } from "./model.ts";

export const SolidCounter = (
  props: CounterProps & {
    readonly label: string;
    readonly messageLog?: MessageLog.MessageLog | undefined;
  },
) => {
  const { model, send } = useModel(
    Counter,
    () => ({ initialCount: props.initialCount, step: props.step }),
    { messageLog: props.messageLog },
  );

  return (
    <div class="button-group" role="group" aria-label={props.label}>
      <button
        class="btn"
        type="button"
        data-variant="outline"
        data-size="icon"
        onClick={() => send(CounterMessage.ClickedDecrement())}
      >
        −
      </button>
      <output>{model().count}</output>
      <button
        class="btn"
        type="button"
        data-variant="outline"
        data-size="icon"
        onClick={() => send(CounterMessage.ClickedIncrement())}
      >
        +
      </button>
    </div>
  );
};
