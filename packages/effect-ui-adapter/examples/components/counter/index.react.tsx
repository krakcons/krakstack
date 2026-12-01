import { Button } from "@base-ui/react/button";
import type { MessageLog } from "@effect/ui";
import { useModel } from "@krak-stack/effect-ui-adapter/react";
import { CounterMessage, type CounterProps } from "./index.ts";
import { Counter } from "./model.ts";

export const ReactCounter = ({
  initialCount,
  step,
  messageLog,
}: CounterProps & {
  readonly messageLog?: MessageLog.MessageLog | undefined;
}) => {
  const { model, send } = useModel(
    Counter,
    { initialCount, step },
    { messageLog },
  );
  return (
    <div className="button-group" role="group" aria-label="Counter / Compteur">
      <Button
        className="btn"
        type="button"
        data-variant="outline"
        data-size="icon"
        onClick={() => send(CounterMessage.ClickedDecrement())}
      >
        −
      </Button>
      <output>{model.count}</output>
      <Button
        className="btn"
        type="button"
        data-variant="outline"
        data-size="icon"
        onClick={() => send(CounterMessage.ClickedIncrement())}
      >
        +
      </Button>
    </div>
  );
};
