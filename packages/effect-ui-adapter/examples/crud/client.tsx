import { BrowserHost } from "@effect/ui/html";
import { TaskList } from "../components/task-list/index.html.ts";
import { ReactTaskList } from "../components/task-list/index.react.tsx";
import { mountComparedViews } from "../inspect.client.tsx";

const locale = document.documentElement.lang === "fr" ? "fr" : "en";
mountComparedViews(
  "react-crud",
  "native-crud",
  (log) => <ReactTaskList locale={locale} messageLog={log} />,
  (target) =>
    BrowserHost.mountEffect(TaskList, { locale }, target, { head: false }),
);
