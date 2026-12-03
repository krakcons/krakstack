// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/dom";
import { Effect, Exit, Scope } from "effect";
import { BrowserHost } from "effect/ui/html";
import { vi } from "vitest";
import { Preview } from "./html.preview";

describe("HTML NotificationMenu", () => {
  it("marks the inbox read on open and moves archived records between tabs", async () => {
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
      fireEvent.click(
        view.getByRole("button", { name: "4 unread notifications" }),
      );
      await waitFor(() =>
        expect(
          view.getByRole("button", { name: "Notifications" }),
        ).toBeTruthy(),
      );
      fireEvent.click(
        await screen.findByRole("button", { name: "Archive all" }),
      );
      await screen.findByText("No new notifications");
      fireEvent.click(screen.getByRole("tab", { name: "Archived" }));
      await waitFor(() => expect(screen.getAllByRole("link")).toHaveLength(5));
    } finally {
      await Effect.runPromise(Scope.close(scope, Exit.void));
      host.remove();
      vi.unstubAllGlobals();
    }
  });
});
