import { BrowserHost } from "@effect/ui/html";
import { mountComparedViews } from "../inspect.client.tsx";
import { makeReactTaskList, ReactTaskList } from "./tasks.react.tsx";
import { TaskList } from "./tasks.ts";

const locale = document.documentElement.lang === "fr" ? "fr" : "en";
mountComparedViews(
  "react-crud",
  "native-crud",
  (log) => {
    const View = log ? makeReactTaskList({ messageLog: log }) : ReactTaskList;
    return <View locale={locale} />;
  },
  (target) =>
    BrowserHost.mountEffect(TaskList, { locale }, target, { head: false }),
);
