// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, waitFor } from "@testing-library/dom";
import { Effect } from "effect";
import { BrowserHost } from "effect/ui/html";
import { Preview } from "./html.preview";

it.effect(
  "keeps controlled order, keyboard announcements, and retained exits in the HTML view",
  () =>
    Effect.scoped(
      Effect.gen(function* () {
        const target = document.body.appendChild(document.createElement("div"));
        yield* Effect.addFinalizer(() => Effect.sync(() => target.remove()));
        const root = yield* BrowserHost.mountEffect(Preview, {}, target, {
          head: false,
        });
        yield* root.adopted;
        const first = target.querySelector<HTMLButtonElement>(
          "[data-motion-key='1'] [data-slot=animated-list-handle]",
        )!;
        first.focus();
        fireEvent.keyDown(first, { key: "End", ctrlKey: true });
        expect(target.querySelector("li")?.dataset.motionKey).toBe("1");
        expect(fireEvent.keyDown(first, { key: "End" })).toBe(false);
        yield* Effect.promise(() =>
          waitFor(() => {
            expect(
              Array.from(
                target.querySelectorAll("li"),
                (row) => row.dataset.motionKey,
              ),
            ).toEqual(["2", "3", "1"]);
            expect(target.querySelector("[role=status]")?.textContent).toBe(
              "Item 1, position 3 of 3.",
            );
          }),
        );
        const remove = first.parentElement?.querySelectorAll("button")[1];
        if (!remove) throw new Error("Missing remove button");
        fireEvent.click(remove);
        yield* Effect.promise(() =>
          waitFor(() => {
            expect(target.querySelector("[data-motion-key='1']")).toBeNull();
            expect(document.activeElement).toBe(target.querySelector("button"));
          }),
        );
      }),
    ),
);
