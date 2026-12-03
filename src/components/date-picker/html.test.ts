import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { DatePicker } from "./html";

it.effect("picks a bounded day without changing the host's date value", () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.make(DatePicker, {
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
