// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, waitFor } from "@testing-library/dom";
import { Effect } from "effect";
import { BrowserHost } from "effect/ui/html";
import { Preview } from "./html.preview";

it.effect(
  "interpolates a changed target while exposing the final formatted value",
  () =>
    Effect.scoped(
      Effect.gen(function* () {
        const target = document.body.appendChild(document.createElement("div"));
        yield* Effect.addFinalizer(() => Effect.sync(() => target.remove()));
        const root = yield* BrowserHost.mountEffect(Preview, {}, target, {
          head: false,
        });
        yield* root.adopted;
        const value = target.querySelector("[data-slot=animated-number]")!;
        const visual = value.querySelector("[aria-hidden=true]")!;
        const initial = visual.textContent;
        const samples: string[] = [];
        const observer = new MutationObserver(() => {
          samples.push(visual.textContent ?? "");
        });
        observer.observe(visual, {
          subtree: true,
          characterData: true,
          childList: true,
        });
        yield* Effect.addFinalizer(() =>
          Effect.sync(() => observer.disconnect()),
        );
        fireEvent.click(target.querySelector("button")!);
        yield* Effect.promise(() =>
          waitFor(() =>
            expect(value.querySelector(".sr-only")?.textContent).not.toBe(
              initial,
            ),
          ),
        );
        const goal = value.querySelector(".sr-only")?.textContent;
        yield* Effect.promise(() =>
          waitFor(() => expect(visual.textContent).toBe(goal)),
        );
        expect(samples.some((text) => text !== initial && text !== goal)).toBe(
          true,
        );
      }),
    ),
);
