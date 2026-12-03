// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, waitFor, within } from "@testing-library/dom";
import { Effect } from "effect";
import { BrowserHost } from "effect/ui/html";
import { Preview } from "./html.preview";

it.effect("keeps form data when returning to an earlier step", () =>
  Effect.scoped(
    Effect.gen(function* () {
      const target = document.body.appendChild(document.createElement("div"));
      yield* Effect.addFinalizer(() => Effect.sync(() => target.remove()));
      const root = yield* BrowserHost.mountEffect(Preview, {}, target, {
        head: false,
      });
      yield* root.adopted;
      const form = target.querySelector("[data-example=form-stepper]");
      if (!(form instanceof HTMLElement))
        throw new Error("Missing form example");
      const section = within(form);
      const input = section.getByRole("textbox");
      fireEvent.input(input, { target: { value: "Ada" } });
      fireEvent.click(section.getByRole("button", { name: "Continue" }));
      yield* Effect.promise(() => section.findByText("Ada"));
      fireEvent.click(section.getByRole("button", { name: "Previous" }));
      yield* Effect.promise(() =>
        waitFor(() => {
          expect(section.getByRole<HTMLInputElement>("textbox").value).toBe(
            "Ada",
          );
          expect(document.activeElement?.tagName).toBe("H3");
        }),
      );
    }),
  ),
);
