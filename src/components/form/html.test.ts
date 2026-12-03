// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, waitFor, within } from "@testing-library/dom";
import { Deferred, Effect, Exit, Redacted, Schema, Scope } from "effect";
import { Component } from "effect/ui";
import { BrowserHost } from "effect/ui/html";
import { vi } from "vitest";
import { Form, SubmitForm } from "./html";

it("validates before saving, preserves native values on failure, and clears dirty after a retry", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const scope = Scope.makeUnsafe();
  const gate = Deferred.makeUnsafe<void>();
  const payloads: unknown[] = [];
  vi.stubGlobal("CSS", { escape: (value: string) => value });
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  });
  const schema = Schema.Struct({
    name: Schema.NonEmptyString,
    attachment: Schema.UndefinedOr(Schema.File),
    areas: Schema.Array(Schema.String),
    accepted: Schema.Boolean,
  });
  const App = Form.pipe(
    Component.provide(
      SubmitForm.layerFromSchema(
        Schema.toStandardSchemaV1(schema),
        (value) =>
          Effect.gen(function* () {
            payloads.push(value);
            if (payloads.length === 1) {
              yield* Deferred.await(gate);
              return yield* Effect.fail("Try again");
            }
          }),
        (message) => message,
      ),
    ),
  );
  const canUnload = () =>
    window.dispatchEvent(new Event("beforeunload", { cancelable: true }));
  try {
    await Effect.runPromise(
      BrowserHost.mountEffect(
        App,
        {
          groups: [
            {
              fields: [
                {
                  kind: "text",
                  name: "name",
                  label: "Name",
                  description: "Enter a display name",
                },
                { kind: "file", name: "attachment", label: "Attachment" },
                { kind: "checkbox", name: "accepted", label: "Accepted" },
                {
                  kind: "multiSelect",
                  name: "areas",
                  label: "Areas",
                  options: [
                    { label: "One", value: "one" },
                    { label: "Two", value: "two" },
                  ],
                },
              ],
            },
          ],
          defaultValues: Redacted.make({
            name: "",
            areas: [],
            accepted: false,
          }),
          protectBeforeUnload: true,
          showReset: true,
        },
        host,
        { head: false },
      ).pipe(Scope.provide(scope)),
    );
    const view = within(host);
    const name = view.getByRole<HTMLInputElement>("textbox", { name: "Name" });
    const attachment = view.getByLabelText<HTMLInputElement>("Attachment");
    const accepted = view.getByRole("checkbox", { name: "Accepted" });
    const submit = () => fireEvent.submit(name.form!);
    submit();
    await waitFor(() => expect(name.getAttribute("aria-invalid")).toBe("true"));
    expect(payloads).toHaveLength(0);
    expect(name.getAttribute("aria-describedby")?.split(" ")).toHaveLength(2);

    fireEvent.input(name, { target: { value: "Ada" } });
    const file = new File(["hi"], "file.txt", { type: "text/plain" });
    fireEvent.change(attachment, { target: { files: [file] } });
    await view.findByText("file.txt");
    const areas = view.getByRole("combobox", { name: "Areas" });
    fireEvent.click(areas);
    fireEvent.click(await view.findByRole("option", { name: "One" }));
    fireEvent.click(await view.findByRole("option", { name: "Two" }));
    await waitFor(() => expect(areas.textContent).toContain("One, Two"));
    fireEvent.keyDown(view.getByRole("option", { name: "Two" }), {
      key: "Escape",
    });
    await waitFor(() =>
      expect(areas.getAttribute("aria-expanded")).toBe("false"),
    );
    fireEvent.click(accepted);
    await waitFor(() =>
      expect(accepted.getAttribute("aria-checked")).toBe("true"),
    );
    const formData = new FormData(name.form!);
    expect(formData.get("accepted")).toBe("on");
    expect(formData.getAll("areas")).toEqual(["one", "two"]);
    await waitFor(() => expect(canUnload()).toBe(false));
    submit();
    await view.findByRole("button", { name: "Submitting…" });
    submit();
    await waitFor(() =>
      expect(payloads).toEqual([
        {
          name: "Ada",
          attachment: file,
          accepted: true,
          areas: ["one", "two"],
        },
      ]),
    );
    Deferred.doneUnsafe(gate, Exit.void);
    await view.findByText("Try again");
    expect(name.value).toBe("Ada");
    expect(canUnload()).toBe(false);
    submit();
    await view.findByText("Saved.");
    expect(payloads).toHaveLength(2);
    await waitFor(() => expect(canUnload()).toBe(true));
    fireEvent.input(name, { target: { value: "Uncommitted" } });
    fireEvent.click(view.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(name.value).toBe("Ada"));
  } finally {
    await Effect.runPromise(Scope.close(scope, Exit.void));
    host.remove();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  }
});
