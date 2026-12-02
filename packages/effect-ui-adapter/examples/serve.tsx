import { renderToString } from "react-dom/server";
import { m } from "../dist/paraglide/messages.js";
import { makeCounterDemo } from "./counter/demo.tsx";
import { makeTaskApi } from "./crud/api.builder.ts";
import { crudPage } from "./crud/page.tsx";
import { dataTablePage } from "./data-table/page.ts";
import { inspectorToggle } from "./inspect.server.tsx";

const CounterDemo = makeCounterDemo();

const basecoatCss = Bun.file(
  new URL("./basecoat.cdn.min.css", import.meta.resolve("basecoat-css")),
);

const counterPage = (request: Request) => {
  const target = new URL(request.url).searchParams.get("inspect");
  const inspected =
    target === "react" || target === "solid" ? target : "native";
  return new Response(
    `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Counter / Compteur</title>
<link rel="stylesheet" href="/basecoat.css">
<style>
  .counter-demo { max-width: 48rem; margin-inline: auto; padding: 2rem 1rem; }
  .counter-demo h1 { font-size: 1.5rem; font-weight: 600; }
  .counter-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: 1rem; margin-block-start: 1.5rem; }
  #react-counter, #solid-counter { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; }
</style>
<main class="counter-demo">
  <h1>Counter / Compteur</h1>
  <p>+1 every 5 seconds / +1 toutes les 5 secondes</p>
  <p><a href="/data-table">${m.adapter_table_title({}, { locale: "en" })}</a> / <a href="/fr/data-table">${m.adapter_table_title({}, { locale: "fr" })}</a></p>
  ${inspectorToggle("/counter", inspected, {
    label: "DevTools / Outils de développement",
    native: "Inspect native / Inspecter la version native",
    react: "Inspect React / Inspecter React",
    solid: `${m.adapter_counter_inspect_solid({}, { locale: "en" })} / ${m.adapter_counter_inspect_solid({}, { locale: "fr" })}`,
  })}
  <div class="counter-grid">
    <article class="card">
      <header><h2>React TSX</h2></header>
      <section id="react-counter"${inspected === "react" ? " data-inspected" : ""}>${renderToString(<CounterDemo />)}</section>
    </article>
    <article class="card">
      <header><h2>SolidJS</h2></header>
      <section id="solid-counter"${inspected === "solid" ? " data-inspected" : ""}></section>
    </article>
    <article class="card">
      <header><h2>Effect UI</h2></header>
      <section id="native-counter"></section>
    </article>
  </div>
</main>
<script type="module" src="/client.js"></script>
</html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
};

const taskApi = makeTaskApi();
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: process.env.PORT ?? 4175,
  routes: {
    "/": counterPage,
    "/counter": counterPage,
    "/crud": crudPage,
    "/fr/crud": crudPage,
    "/data-table": dataTablePage,
    "/fr/data-table": dataTablePage,
    "/demo-member.svg": () =>
      new Response(Bun.file(`${import.meta.dir}/../../../public/demo-member.svg`)),
    "/data-table.css": () =>
      new Response(Bun.file(`${import.meta.dir}/../dist/data-table/table.css`)),
    "/basecoat.css": () => new Response(basecoatCss),
    "/crud.css": () =>
      new Response(Bun.file(`${import.meta.dir}/crud/tasks.css`)),
    "/client.js": () =>
      new Response(Bun.file(`${import.meta.dir}/../dist/counter/client.js`), {
        headers: { "Content-Type": "text/javascript; charset=utf-8" },
      }),
    "/crud.js": () =>
      new Response(Bun.file(`${import.meta.dir}/../dist/crud/client.js`), {
        headers: { "Content-Type": "text/javascript; charset=utf-8" },
      }),
    "/data-table.js": () =>
      new Response(Bun.file(`${import.meta.dir}/../dist/data-table/client.js`), {
        headers: { "Content-Type": "text/javascript; charset=utf-8" },
      }),
  },
  fetch: (request) => taskApi.handler(request),
});

console.log(new URL("/counter", server.url).href);
