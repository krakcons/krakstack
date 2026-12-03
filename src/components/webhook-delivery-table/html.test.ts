// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { fireEvent, screen, within } from "@testing-library/dom";
import { Effect } from "effect";
import { BrowserHost } from "effect/ui/html";
import { vi } from "vitest";
import { Preview } from "./html.preview";

describe("HTML WebhookDeliveryTable", () => {
  it.live("filters by displayed status and opens that row's payload", () =>
    Effect.gen(function* () {
      const host = document.body.appendChild(document.createElement("div"));
      vi.stubGlobal("CSS", {
        escape: (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, "\\$&"),
      });
      Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
        configurable: true,
        value: vi.fn(),
      });
      yield* Effect.addFinalizer(() =>
        Effect.promise(async () => {
          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          );
          host.remove();
          vi.unstubAllGlobals();
          Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
        }),
      );
      const root = yield* BrowserHost.mountEffect(Preview, {}, host, {
        head: false,
      });
      yield* root.adopted;
      yield* Effect.promise(async () => {
        const view = within(host);
        fireEvent.click(view.getByRole("menuitem", { name: "Filters" }));
        fireEvent.keyDown(
          await view.findByRole("menuitem", { name: "Status" }),
          {
            key: "ArrowRight",
          },
        );
        fireEvent.click(await view.findByRole("checkbox", { name: "Failed" }));
        fireEvent.click(view.getByRole("button", { name: "Apply filter" }));
        const selected = await view.findByRole("button", {
          name: "View JSON: delivery-2",
        });
        expect(
          view.queryByRole("button", { name: "View JSON: delivery-1" }),
        ).toBeNull();
        expect(view.getByText(/HTTP 503/)).toBeTruthy();
        fireEvent.click(selected);
        expect(
          await screen.findByText(/"invoiceId": "invoice-2"/),
        ).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        await view.findByRole("button", { name: "View JSON: delivery-2" });
        fireEvent.click(await view.findByRole("menuitem", { name: "Filters" }));
        fireEvent.keyDown(
          await view.findByRole("menuitem", { name: "Status" }),
          {
            key: "ArrowRight",
          },
        );
        // Server pages omit rows outside the active filter but their options remain available.
        expect(
          await view.findByRole("checkbox", { name: "Success" }),
        ).toBeTruthy();
      });
    }),
  );
});
