// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, waitFor, within } from "@testing-library/dom";
import { Effect } from "effect";
import { BrowserHost } from "effect/ui/html";
import { afterEach, beforeEach, vi } from "vitest";
import { Preview } from "./html.preview";

beforeEach(() => {
  vi.stubGlobal("CSS", {
    escape: (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "\\$&"),
  });
});
afterEach(async () => {
  // Dialog schedules focus restoration on the next frame during cleanup.
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.effect("opens from the trigger, filters, and emits the picked result", () =>
  Effect.scoped(
    Effect.gen(function* () {
      const target = document.body.appendChild(document.createElement("div"));
      yield* Effect.addFinalizer(() => Effect.sync(() => target.remove()));
      const root = yield* BrowserHost.mountEffect(Preview, {}, target, {
        head: false,
      });
      yield* root.adopted;
      const page = within(document.body);
      const trigger = within(target).getByRole("button");
      // Kit checks layout for both initial focus and focus return; jsdom has none.
      const box = new DOMRect(0, 0, 32, 32);
      const rects: DOMRectList = {
        0: box,
        length: 1,
        item: (index: number) => (index === 0 ? box : null),
        [Symbol.iterator]: () => [box].values(),
      };
      vi.spyOn(trigger, "getClientRects").mockReturnValue(rects);
      vi.spyOn(HTMLInputElement.prototype, "getClientRects").mockReturnValue(
        rects,
      );
      trigger.focus();
      fireEvent.click(trigger);
      const input = yield* Effect.promise(() => page.findByRole("combobox"));
      yield* Effect.promise(() =>
        waitFor(() => expect(document.activeElement).toBe(input)),
      );
      fireEvent.input(input, { target: { value: "pack" } });
      const result = yield* Effect.promise(() =>
        page.findByRole("option", { name: /packages/i }),
      );
      expect(page.getAllByRole("option")).toHaveLength(1);
      fireEvent.click(result);
      yield* Effect.promise(() =>
        waitFor(() => {
          expect(target.querySelector("output")?.textContent).toMatch(
            /packages/i,
          );
          expect(document.activeElement).toBe(trigger);
        }),
      );
    }),
  ),
);
