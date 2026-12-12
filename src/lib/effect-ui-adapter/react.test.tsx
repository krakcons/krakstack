// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Command, Component, Query, UiSchema } from "effect/ui";
import * as adapter from "./react";
import { React } from "./react";

it("exposes the adapter functions only through the named React export", () => {
  expect(Object.keys(adapter).sort()).toEqual([
    "ModelMessageLogContext",
    "React",
  ]);
});

it("keeps a command binding stable while forwarding to the latest callback", async () => {
  const pending = Promise.withResolvers<string>();
  const bind = (run: (value: string) => Promise<string>) => ({ run });
  const initialProps: { save: (value: string) => Promise<string> } = {
    save: () => pending.promise,
  };
  const { result, rerender } = renderHook(
    ({ save }) => React.useCommandBinding(save, bind),
    { initialProps },
  );
  const binding = result.current;
  const started = binding.run("first");
  rerender({ save: async (value) => `new:${value}` });
  expect(result.current).toBe(binding);
  expect(await binding.run("second")).toBe("new:second");
  pending.resolve("original");
  expect(await started).toBe("original");
});

class ReadValue extends Query.Service<ReadValue>()("test/ReadValue", {
  args: { id: Schema.String },
  success: Schema.String,
  error: Schema.Never,
  staleTime: 0,
  persist: false,
}) {}

class Refresh extends Command.Service<Refresh>()("test/Refresh", {
  args: { id: Schema.String },
  success: Component.Noop,
}) {}

it("publishes query-only changes and drops results for previous arguments", async () => {
  let version = 1;
  let finishTeamB: ((value: string) => void) | undefined;
  const Message = UiSchema.TaggedEnum({ Refresh: {} });
  const Model = React.component({
    name: "TestQuerySnapshots",
    props: ReadValue.args,
    model: Schema.Null,
    message: Message,
    queries: {
      value: {
        query: ReadValue,
        args: ({ props }: { props: typeof ReadValue.args.Type }) => props,
        dropPrevious: true,
      },
    },
  })
    .make({
      init: () => null,
      update: { Refresh: ($) => $.run(Refresh.make($.props)) },
    })
    .pipe(
      Component.provide([
        ReadValue.toLayer(({ id }) =>
          id === "a"
            ? Effect.sync(() => `a:${version}`)
            : Effect.promise(
                () =>
                  new Promise<string>((resolve) => {
                    finishTeamB = resolve;
                  }),
              ),
        ),
        Refresh.toLayer((args) => ReadValue.invalidate(args)),
      ]),
    );
  const { result, rerender } = renderHook(
    ({ id }) => React.useView(Model, { id }),
    {
      initialProps: { id: "a" },
    },
  );
  const value = () => {
    const resultValue = result.current.queries?.value;
    return resultValue && AsyncResult.getOrElse(resultValue, () => undefined);
  };
  await waitFor(() => expect(value()).toBe("a:1"));
  version = 2;
  act(() => result.current.send(Message.Refresh()));
  await waitFor(() => expect(value()).toBe("a:2"));
  expect(result.current.model).toBeNull();

  rerender({ id: "b" });
  await waitFor(() => expect(finishTeamB).toBeDefined());
  expect(value()).toBeUndefined();
  act(() => finishTeamB?.("b:2"));
  await waitFor(() => expect(value()).toBe("b:2"));
});

it("retains identical keyed snapshots across repaints but publishes a new key order", async () => {
  let observedLabel: string | undefined;
  const Props = Schema.Struct({
    ids: Schema.Array(Schema.String),
    label: Schema.String,
  });
  const Model = React.component({
    name: "TestKeyedQuerySnapshots",
    props: Props,
    model: Schema.Null,
    message: Schema.Never,
    queries: {
      values: {
        queryMany: ReadValue,
        args: ({ props }: { props: typeof Props.Type }) => {
          observedLabel = props.label;
          return props.ids.map((id) => ({ id }));
        },
      },
    },
  })
    .make({ init: () => null, update: () => null })
    .pipe(Component.provide(ReadValue.toLayer(({ id }) => Effect.succeed(id))));

  const { result, rerender } = renderHook(
    (props: typeof Props.Type) => React.useView(Model, props),
    { initialProps: { ids: ["a", "b"], label: "before" } },
  );
  await waitFor(() => {
    expect(
      result.current.queries?.values.map(({ result }) =>
        AsyncResult.getOrElse(result, () => undefined),
      ),
    ).toEqual(["a", "b"]);
  });
  const previous = result.current.queries;
  rerender({ ids: ["a", "b"], label: "after" });
  await waitFor(() => expect(observedLabel).toBe("after"));
  expect(result.current.queries).toBe(previous);

  rerender({ ids: ["b", "a"], label: "after" });
  await waitFor(() =>
    expect(result.current.queries?.values.map(({ args }) => args.id)).toEqual([
      "b",
      "a",
    ]),
  );
});
