import { Button } from "@base-ui/react/button";
import type { MessageLog } from "@effect/ui";
import { useState } from "react";
import { counterDemoProps } from "../components/counter/index.ts";
import { ReactCounter } from "../components/counter/index.react.tsx";

export const makeCounterDemo = (messageLog?: MessageLog.MessageLog) => {
  const CounterDemo = () => {
    const [visible, setVisible] = useState(true);
    return (
      <>
        {visible && (
          <ReactCounter {...counterDemoProps} messageLog={messageLog} />
        )}
        <Button
          className="btn"
          type="button"
          data-variant="outline"
          data-size="sm"
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? "Unmount / Démonter" : "Mount / Monter"}
        </Button>
      </>
    );
  };
  return CounterDemo;
};
