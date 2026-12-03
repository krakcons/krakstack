// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { BrowserHost } from "effect/ui/html";
import { vi } from "vitest";
import { Preview } from "./html.preview";

it.effect(
  "animates measured height changes and ignores a hidden ancestor",
  () =>
    Effect.scoped(
      Effect.gen(function* () {
        const target = document.body.appendChild(document.createElement("div"));
        const originalAnimate = Object.getOwnPropertyDescriptor(
          HTMLElement.prototype,
          "animate",
        );
        const animate = vi.fn(() => ({ cancel: vi.fn() }));
        Object.defineProperty(HTMLElement.prototype, "animate", {
          configurable: true,
          value: animate,
        });
        let notify = () => {};
        const disconnect = vi.fn();
        const observer = vi.fn(
          class {
            constructor(callback: () => void) {
              notify = callback;
            }
            observe = vi.fn();
            disconnect = disconnect;
          },
        );
        vi.stubGlobal("ResizeObserver", observer);
        yield* Effect.addFinalizer(() =>
          Effect.sync(() => {
            vi.unstubAllGlobals();
            if (originalAnimate)
              Object.defineProperty(
                HTMLElement.prototype,
                "animate",
                originalAnimate,
              );
            else Reflect.deleteProperty(HTMLElement.prototype, "animate");
            target.remove();
          }),
        );
        const root = yield* BrowserHost.mountEffect(Preview, {}, target, {
          head: false,
        });
        yield* root.adopted;
        const wrapper = target.querySelector<HTMLDivElement>(
          "[data-slot=auto-height]",
        )!;
        const content = wrapper.firstElementChild!;
        const rect = new DOMRect(0, 0, 100, 40);
        const measure = vi
          .spyOn(content, "getBoundingClientRect")
          .mockReturnValue(rect);
        const boxes = vi.spyOn(content, "getClientRects");
        boxes.mockReturnValue(document.body.getClientRects());
        notify();
        expect(wrapper.style.height).toBe("");
        boxes.mockReturnValue(
          Object.assign([rect], {
            item: (index: number) => (index === 0 ? rect : null),
          }),
        );
        notify();
        expect(wrapper.style.height).toBe("40px");
        expect(animate).not.toHaveBeenCalled();
        measure.mockReturnValue(new DOMRect(0, 0, 100, 100));
        notify();
        expect(wrapper.style.height).toBe("100px");
        expect(animate).toHaveBeenCalledWith(
          [{ height: "40px" }, { height: "100px" }],
          expect.objectContaining({ duration: 200 }),
        );
      }),
    ),
);
