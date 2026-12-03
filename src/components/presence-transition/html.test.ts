// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, waitFor } from "@testing-library/dom";
import { Effect } from "effect";
import { BrowserHost } from "effect/ui/html";
import { vi } from "vitest";
import { Preview } from "./html.preview";

it.effect(
  "exits inertly, cancels an interrupted exit, and unmounts after a completed exit",
  () =>
    Effect.scoped(
      Effect.gen(function* () {
        const target = document.body.appendChild(document.createElement("div"));
        const original = Object.getOwnPropertyDescriptor(
          HTMLElement.prototype,
          "animate",
        );
        const animations: Array<{
          onfinish: (() => void) | null;
          cancel: () => void;
        }> = [];
        Object.defineProperty(HTMLElement.prototype, "animate", {
          configurable: true,
          value: vi.fn(() => {
            const animation = { onfinish: null, cancel: vi.fn() };
            animations.push(animation);
            return animation;
          }),
        });
        yield* Effect.addFinalizer(() =>
          Effect.sync(() => {
            target.remove();
            if (original)
              Object.defineProperty(HTMLElement.prototype, "animate", original);
            else Reflect.deleteProperty(HTMLElement.prototype, "animate");
          }),
        );
        const root = yield* BrowserHost.mountEffect(Preview, {}, target, {
          head: false,
        });
        yield* root.adopted;
        const panel = target.querySelector("[data-slot=presence-transition]")!;
        const button = target.querySelector("button")!;
        expect(animations).toHaveLength(0);
        fireEvent.click(button);
        yield* Effect.promise(() =>
          waitFor(() => {
            expect(panel.hasAttribute("inert")).toBe(true);
            expect(animations).toHaveLength(1);
          }),
        );
        fireEvent.click(button);
        yield* Effect.promise(() =>
          waitFor(() => {
            expect(panel.hasAttribute("inert")).toBe(false);
            expect(animations[0]?.cancel).toHaveBeenCalled();
          }),
        );
        fireEvent.click(button);
        yield* Effect.promise(() =>
          waitFor(() => expect(animations).toHaveLength(3)),
        );
        animations[2]?.onfinish?.();
        yield* Effect.promise(() =>
          waitFor(() => expect(panel.isConnected).toBe(false)),
        );
        fireEvent.click(button);
        yield* Effect.promise(() =>
          waitFor(() => {
            expect(
              target.querySelector("[data-slot=presence-transition]"),
            ).not.toBeNull();
            expect(animations).toHaveLength(4);
          }),
        );
      }),
    ),
);
