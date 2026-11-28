# `@krak-stack/effect-ui-adapter`

Run an Effect UI component's model, updates, and scoped subscriptions while
React renders a hand-written TSX view. Import the named adapter from the
workspace package:

```tsx
import { effectUiToReact } from "@krak-stack/effect-ui-adapter";

const ReactCounter = effectUiToReact(Counter, initCounter, ({ model, send }) => (
  <button type="button" onClick={() => send(CounterMessage.ClickedIncrement())}>
    {model.count}
  </button>
));
```

The adapter renders the initial model during React SSR and starts the Effect UI
runtime after hydration. It does not convert HTML views to JSX, run HTML
element mounts, or hydrate query results. A root failure is surfaced to
the nearest React error boundary.

## Run the counter

From the repository root:

```sh
bun install --frozen-lockfile
bun run --cwd packages/effect-ui-adapter demo
```

Open <http://127.0.0.1:4175/counter>. The [example](examples/counter) compares
React TSX with Base UI and native Effect UI with `@effect/ui-kit`, sharing
Basecoat CSS. Both counters have **− / +** controls and increment once every
five seconds. The React view is server-rendered and hydrates in the browser.
The native view mounts in the browser with `BrowserHost.mountEffect`. Both timers
start on the client.

Choose **Inspect native** (the default) or **Inspect React** above the
counters, then open the DevTools launcher in the bottom-right corner. Both
counters stay available, but DevTools records only the selected one.
Switching reloads the demo. Time travel is available only for the native
Effect UI view.

## Run the task-list CRUD example

The same demo server serves <http://127.0.0.1:4175/crud> and
<http://127.0.0.1:4175/fr/crud>. Add a task, complete or reopen it, and
delete it in either view. Both views use the same in-memory server store
and Effect HttpApi contract. A Command writes to the API and invalidates
the task-list Query in that view; reload to see changes made from the
other view. Tasks reset when the server restarts.

As in the counter demo, choose **Inspect native** or **Inspect React**,
then open the bottom-right DevTools launcher. Use the **Commands** filter
to inspect writes and **Everything** to see query refreshes.
