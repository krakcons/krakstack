import { BrowserHost } from "@effect/ui/html";
import { mountComparedViews } from "../inspect.client.tsx";
import { Counter } from "./counter.ts";
import { counterDemoProps, makeCounterDemo } from "./demo.tsx";

mountComparedViews(
  "react-counter",
  "native-counter",
  (log) => {
    const CounterDemo = makeCounterDemo(log);
    return <CounterDemo />;
  },
  (target) =>
    BrowserHost.mountEffect(Counter, counterDemoProps, target, { head: false }),
);
