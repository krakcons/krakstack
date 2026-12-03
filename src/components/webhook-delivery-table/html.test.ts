// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { fireEvent, screen, within } from "@testing-library/dom";
import { Effect, Exit, Scope } from "effect";
import { BrowserHost } from "effect/ui/html";
import { vi } from "vitest";
import { Preview } from "./html.preview";

describe("HTML WebhookDeliveryTable", () => {
  it("filters by displayed status and opens that row's payload", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const scope = Scope.makeUnsafe();
    vi.stubGlobal("CSS", {
      escape: (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, "\\$&"),
    });
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: vi.fn(),
    });
    try {
      await Effect.runPromise(
        BrowserHost.mountEffect(Preview, {}, host, { head: false }).pipe(
          Scope.provide(scope),
        ),
      );
      const view = within(host);
      fireEvent.click(view.getByRole("combobox", { name: "Status" }));
      fireEvent.click(await view.findByRole("option", { name: "Failed" }));
      const selected = await view.findByRole("button", { name: "View JSON" });
      expect(view.getByText(/HTTP 503/)).toBeTruthy();
      fireEvent.click(selected);
      expect(await screen.findByText(/"invoiceId": "invoice-2"/)).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Close" }));
      await screen.findByRole("button", { name: "View JSON" });
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    } finally {
      await Effect.runPromise(Scope.close(scope, Exit.void));
      host.remove();
      vi.unstubAllGlobals();
      Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    }
  });
});
