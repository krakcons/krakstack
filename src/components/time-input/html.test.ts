import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { TimeInput } from "./html";

it.effect("dismisses the chooser without changing the controlled time", () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.make(TimeInput, {
      value: "09:30",
      hourCycle: 24,
      locale: "en",
    });
    const trigger = HtmlLocator.role("button", { name: "Open time picker" });
    yield* play.click(trigger);
    yield* play.expect(trigger).toHaveAttribute("aria-expanded", "true");
    yield* play.click(HtmlLocator.role("button", { name: "Done" }));
    yield* play.expect(trigger).toHaveAttribute("aria-expanded", "false");
    yield* play.expect(HtmlLocator.label("Time")).toHaveValue("09:30");
    expect(play.root.emitted).toEqual([]);
  }).pipe(Effect.provide(TestHost.layer())),
);

it.effect("normalizes native edits to the configured precision", () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.make(TimeInput, {
      value: "09:30:00.000",
      precision: "millisecond",
      locale: "en",
    });
    yield* play.type(HtmlLocator.label("Time"), "13:02:03.4");
    expect(play.root.emitted.at(-1)).toEqual({
      _tag: "ValueChanged",
      value: "13:02:03.400",
    });
  }).pipe(Effect.provide(TestHost.layer())),
);

it.effect("selects a time from the chooser and emits the canonical value", () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.make(TimeInput, {
      value: "09:30",
      hourCycle: 24,
      minuteStep: 15,
      locale: "en",
    });
    const trigger = HtmlLocator.role("button", { name: "Open time picker" });
    yield* play.click(trigger);
    yield* play.change(HtmlLocator.role("radio", { name: "45" }), {
      checked: true,
    });
    expect(play.root.emitted).toEqual([
      { _tag: "ValueChanged", value: "09:45" },
    ]);
    yield* play.expect(trigger).toHaveAttribute("aria-expanded", "true");
  }).pipe(Effect.provide(TestHost.layer())),
);
