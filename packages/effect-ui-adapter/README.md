# `@krak-stack/effect-ui-adapter`

Run an Effect UI component's model, updates, and scoped subscriptions while
React renders a hand-written TSX view. Import `useModel` from the
workspace package:

```tsx
import { useModel } from "@krak-stack/effect-ui-adapter/react";

const ReactCounter = (props: CounterProps) => {
  const { model, send } = useModel(Counter, props);
  return (
    <button type="button" onClick={() => send(CounterMessage.ClickedIncrement())}>
      {model.count}
    </button>
  );
};
```

The hook reads the initial model from `Counter.init(props)` during React SSR,
starts the Effect UI runtime after hydration, and disposes it on unmount.
Keep the Effect UI component definition outside the React component. The hook
does not convert HTML views to JSX, run HTML
element mounts, or hydrate query results. A root failure is surfaced to
the nearest React error boundary.

The [counter](examples/components/counter) and
[task list](examples/components/task-list) each keep their Effect UI model and
behavior in `index.ts`, their Effect UI browser view in `index.html.ts`, and
their React view in `index.react.tsx`. The views share the behavior without
importing each other. In these demos, “native” means the Effect UI browser
renderer, not React Native.

The counter also has an `index.native.ts` view for `@effect/ui-native`.
Its Scene test exercises native presses and a simulated timer tick without a
device. From the repository root:

```sh
bun --bun vitest run packages/effect-ui-adapter/examples/components/counter/index.native.test.ts
```

## SolidJS

Import `useModel` from `@krak-stack/effect-ui-adapter/solid`. Pass props as a
function so Solid can track changes, and read the model with `model()`:

```tsx
import { useModel } from "@krak-stack/effect-ui-adapter/solid";

const SolidCounter = (props: CounterProps) => {
  const { model, send } = useModel(Counter, () => ({
    initialCount: props.initialCount,
    step: props.step,
  }));
  return (
    <button type="button" onClick={() => send(CounterMessage.ClickedIncrement())}>
      {model().count}
    </button>
  );
};
```

The Solid hook starts the Effect UI runtime on mount and stops it on cleanup.
The [Solid counter](examples/components/counter/index.solid.tsx) shares the
same model and messages as the React counter.

## Run the counter

From the repository root:

```sh
bun install --frozen-lockfile
bun run --cwd packages/effect-ui-adapter demo
```

Open <http://127.0.0.1:4175/counter>. The [example](examples/counter) compares
React TSX with Base UI, SolidJS, and native Effect UI with `@effect/ui-kit`,
sharing Basecoat CSS. All three counters have **− / +** controls and increment
once every five seconds. React hydrates server-rendered HTML; Solid and native
Effect UI mount in the browser. All timers start on the client.

Choose **Inspect native** (the default), **Inspect React**, or **Inspect
SolidJS** above the counters, then open the DevTools launcher in the
bottom-right corner. All three counters stay available, but DevTools records
only the selected counter.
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
