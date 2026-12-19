import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { FilterButton } from "./html";
import { FilterEvents } from "./index";

it.effect(
  "requests changes to standalone filters using caller-supplied fields",
  () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(FilterButton, {
        iconOnly: true,
        fields: [
          {
            id: "topic",
            label: "Topic",
            kind: "values",
            options: [{ value: "science", label: "Science" }],
          },
        ],
        filters: [],
      });
      const trigger = HtmlLocator.role("button", { name: "Filters" });
      yield* play.expect(trigger).toHaveAttribute("aria-description", false);
      yield* play.click(trigger);
      yield* play.keydown(
        HtmlLocator.role("menuitem", { name: "Topic" }),
        "ArrowRight",
      );
      const science = HtmlLocator.role("menuitemcheckbox", { name: "Science" });
      yield* play.click(science);
      expect(play.root.emitted).toContainEqual(
        FilterEvents.Changed({
          id: "topic",
          filter: { id: "topic", kind: "values", values: ["science"] },
        }),
      );
      yield* play.expect(science).toHaveAttribute("aria-checked", "false");
    }).pipe(Effect.provide(TestHost.layer())),
);
