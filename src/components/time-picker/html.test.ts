import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { TimePicker } from "./html";

it.effect("dismisses the chooser without changing the controlled time", () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.make(TimePicker, {
      value: "09:30",
      hourCycle: 24,
      locale: "en",
    });
    const trigger = HtmlLocator.role("button", { name: "Open time picker" });
    yield* play.click(trigger);
    yield* play.expect(trigger).toHaveAttribute("aria-expanded", "true");
    yield* play.click(HtmlLocator.role("button", { name: "Done" }));
    yield* play.expect(trigger).toHaveAttribute("aria-expanded", "false");
    yield* play
      .expect(HtmlLocator.role("textbox", { name: "Time" }))
      .toHaveValue("09:30");
    expect(play.root.emitted).toEqual([]);
  }).pipe(Effect.provide(TestHost.layer())),
);
