import { BrowserHost } from "@effect/ui/html";
import { counterDemoProps } from "../components/counter/index.ts";
import { Counter } from "../components/counter/index.html.ts";
import { mountComparedViews } from "../inspect.client.tsx";
import { makeCounterDemo } from "./demo.tsx";
import { mountSolidCounter } from "./solid.client.tsx";

mountComparedViews(
  "react-counter",
  "native-counter",
  (log) => {
    const CounterDemo = makeCounterDemo(log);
    return <CounterDemo />;
  },
  (target) =>
    BrowserHost.mountEffect(Counter, counterDemoProps, target, { head: false }),
  { id: "solid-counter", mount: mountSolidCounter },
);
