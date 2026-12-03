// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, waitFor, within } from "@testing-library/dom";
import { Effect, Exit, Redacted, Schema, Scope } from "effect";
import { Component } from "effect/ui";
import { BrowserHost } from "effect/ui/html";
import { EffectForm, layerFromEffectSchema } from "./html";

it("submits decoded values only after a draft changes and commits a new baseline", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const scope = Scope.makeUnsafe();
  const values: number[] = [];
  const Counter = Schema.Struct({ amount: Schema.NumberFromString });
  const App = EffectForm.pipe(
    Component.provide(
      layerFromEffectSchema(Counter, ({ amount }) =>
        Effect.sync(() => {
          values.push(amount);
        }),
      ),
    ),
  );
  try {
    await Effect.runPromise(
      BrowserHost.mountEffect(
        App,
        {
          defaultValues: Redacted.make({ amount: "1" }),
          groups: [
            { fields: [{ kind: "text", name: "amount", label: "Amount" }] },
          ],
        },
        host,
        { head: false },
      ).pipe(Scope.provide(scope)),
    );
    const view = within(host);
    const field = view.getByRole<HTMLInputElement>("textbox");
    expect(view.getByRole<HTMLButtonElement>("button").disabled).toBe(true);
    fireEvent.submit(field.form!);
    fireEvent.input(field, { target: { value: "2" } });
    await waitFor(() =>
      expect(view.getByRole<HTMLButtonElement>("button").disabled).toBe(false),
    );
    expect(values).toEqual([]);
    fireEvent.submit(field.form!);
    await view.findByText("Saved.");
    expect(values).toEqual([2]);
    expect(view.getByRole<HTMLButtonElement>("button").disabled).toBe(true);
  } finally {
    await Effect.runPromise(Scope.close(scope, Exit.void));
    host.remove();
  }
});
