// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, within } from "@testing-library/react";
import { Effect, Schema } from "effect";
import { UiSchema } from "effect/ui";
import { BrowserHost, Html } from "effect/ui/html";
import { useState } from "react";
import { ReactIsland } from "./html";

const Counter = ({ label }: { label: string }) => {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      {label}: {count}
    </button>
  );
};

const Message = UiSchema.TaggedEnum({ Rename: {} });
const Host = Html.component({
  name: "IslandTestHost",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "Before",
  update: { Rename: () => "After" },
  view: (h, label) =>
    h.div.children(
      h.button.on("click", Message.Rename()).children("Rename"),
      ReactIsland(h, { component: Counter, props: { label } }),
    ),
});

it.effect(
  "updates the React component props without resetting local state",
  () =>
    Effect.scoped(
      Effect.gen(function* () {
        const target = document.body.appendChild(document.createElement("div"));
        yield* Effect.addFinalizer(() => Effect.sync(() => target.remove()));
        const root = yield* BrowserHost.mountEffect(Host, {}, target, {
          head: false,
        });
        yield* root.adopted;
        yield* Effect.promise(async () => {
          const view = within(target);
          fireEvent.click(
            await view.findByRole("button", { name: "Before: 0" }),
          );
          await view.findByRole("button", { name: "Before: 1" });
          fireEvent.click(view.getByRole("button", { name: "Rename" }));
          expect(
            await view.findByRole("button", { name: "After: 1" }),
          ).toBeTruthy();
        });
      }),
    ),
);
