// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { fireEvent, waitFor, within } from "@testing-library/dom";
import { Effect, Exit, Scope } from "effect";
import { BrowserHost } from "effect/ui/html";
import { Preview } from "./html.preview";

describe("HTML ToastProvider", () => {
  it("routes an action to its scoped manager and replaces a progress toast", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const scope = Scope.makeUnsafe();
    try {
      await Effect.runPromise(
        BrowserHost.mountEffect(Preview, {}, host, { head: false }).pipe(
          Scope.provide(scope),
        ),
      );
      const view = within(host);
      fireEvent.click(view.getByRole("button", { name: "Toast with action" }));
      expect(
        await view.findByRole("button", {
          name: "Dismiss notification",
          hidden: true,
        }),
      ).toBeTruthy();
      fireEvent.click(
        await view.findByRole("button", { name: "Undo", hidden: true }),
      );
      await waitFor(() =>
        expect(view.getAllByText(/restored/i).length).toBeGreaterThan(0),
      );
      fireEvent.click(
        view.getByRole("button", { name: "Start loading toast" }),
      );
      fireEvent.click(
        await view.findByRole("button", { name: "Finish sample export" }),
      );
      expect(await view.findByText("Sample export ready")).toBeTruthy();
      await waitFor(() =>
        expect(host.querySelector("[data-type=loading]")).toBeNull(),
      );
    } finally {
      await Effect.runPromise(Scope.close(scope, Exit.void));
      host.remove();
    }
  });
});
