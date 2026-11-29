import { renderToString } from "react-dom/server";
import { ReactTaskList } from "../components/task-list/index.react.tsx";
import { inspectorToggle } from "../inspect.server.tsx";
import { taskCopy } from "./copy.ts";

export const crudPage = (request: Request) => {
  const path = new URL(request.url).pathname;
  const locale = path === "/fr/crud" ? "fr" : "en";
  const copy = taskCopy(locale);
  const inspectReact =
    new URL(request.url).searchParams.get("inspect") === "react";
  return new Response(
    `<!doctype html>
<html lang="${locale}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${copy.title}</title>
<link rel="stylesheet" href="/basecoat.css">
<link rel="stylesheet" href="/crud.css">
<main class="task-demo">
  <header class="task-demo-header">
    <div><h1>${copy.title}</h1><p>${copy.description}</p></div>
    ${inspectorToggle(path, inspectReact ? "react" : "native", copy.inspector)}
  </header>
  <div class="task-demo-grid">
    <article class="card">
      <header><h2>React</h2></header>
      <section id="react-crud"${inspectReact ? " data-inspected" : ""}>${renderToString(<ReactTaskList locale={locale} />)}</section>
    </article>
    <article class="card">
      <header><h2>Effect UI</h2></header>
      <section id="native-crud"></section>
    </article>
  </div>
</main>
<script type="module" src="/crud.js"></script>
</html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
};
