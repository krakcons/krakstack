import { expect, it } from "@effect/vitest";
import { DateTime, Effect } from "effect";
import { TestClock } from "effect/testing";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { DateInput } from "./html";

it.effect("picks a bounded day without changing the host's date value", () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.make(DateInput, {
      value: "2026-11-11",
      min: "2026-11-10",
      max: "2026-11-12",
      locale: "en",
    });
    const trigger = HtmlLocator.role("button", { name: "Open calendar" });
    yield* play.click(trigger);
    yield* play.click(
      HtmlLocator.role("button", { name: /November 12, 2026/ }),
    );
    expect(play.root.emitted).toEqual([
      { _tag: "ValueChanged", value: "2026-11-12" },
    ]);
    yield* play
      .expect(HtmlLocator.role("textbox", { name: "Date" }))
      .toHaveValue("2026-11-11");
    yield* play.expect(trigger).toHaveAttribute("aria-expanded", "false");
  }).pipe(Effect.provide(TestHost.layer())),
);

it.effect(
  "highlights today in the preferred zone across a UTC month boundary",
  () =>
    Effect.gen(function* () {
      yield* TestClock.setTime(
        DateTime.toEpochMillis(DateTime.makeUnsafe("2026-12-01T02:00:00Z")),
      );
      const play = yield* HtmlPlay.make(DateInput, {
        value: "",
        timeZone: "America/Los_Angeles",
      });
      yield* play.click(HtmlLocator.role("button", { name: "Open calendar" }));
      yield* play
        .expect(HtmlLocator.role("button", { name: /November 30, 2026/ }))
        .toHaveAttribute("aria-current", "date");
      yield* play
        .expect(HtmlLocator.role("textbox", { name: "Date" }))
        .toHaveValue("");
    }).pipe(Effect.provide(TestHost.layer())),
);
