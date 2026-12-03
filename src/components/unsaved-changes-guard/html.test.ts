// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/dom";
import { Effect, Exit, Scope } from "effect";
import { BrowserHost } from "effect/ui/html";
import { vi } from "vitest";
import { Preview } from "./html.preview";

describe("HTML UnsavedChangesGuard", () => {
  it("protects a dirty draft, keeps it on cancellation, and unprotects it after save", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const scope = Scope.makeUnsafe();
    vi.stubGlobal("CSS", {
      escape: (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, "\\$&"),
    });
    try {
      await Effect.runPromise(
        BrowserHost.mountEffect(Preview, {}, host, { head: false }).pipe(
          Scope.provide(scope),
        ),
      );
      const view = within(host);
      const field = view.getByRole<HTMLInputElement>("textbox");
      fireEvent.input(field, { target: { value: "Unsaved name" } });
      const canUnload = () =>
        window.dispatchEvent(new Event("beforeunload", { cancelable: true }));
      await waitFor(() => expect(canUnload()).toBe(false));
      fireEvent.click(view.getByRole("link"));
      fireEvent.click(
        await screen.findByRole("button", { name: "Keep editing" }),
      );
      fireEvent.click(
        await view.findByRole("button", { name: "Save example draft" }),
      );
      expect(field.value).toBe("Unsaved name");
      await waitFor(() => expect(canUnload()).toBe(true));
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    } finally {
      await Effect.runPromise(Scope.close(scope, Exit.void));
      host.remove();
      vi.unstubAllGlobals();
    }
  });
});
