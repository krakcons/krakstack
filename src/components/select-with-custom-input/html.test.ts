import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { SelectWithCustomInput } from "./html";

const props = {
  label: "Reason",
  name: "reason",
  options: [
    { value: "billing", label: "Billing" },
    {
      value: "other",
      label: "Other",
      input: { label: "Your reason", required: true },
    },
  ],
};

describe("SelectWithCustomInput HTML", () => {
  it.effect("requests selection without storing the host value", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(SelectWithCustomInput, {
        ...props,
        value: null,
      });
      yield* play.click(HtmlLocator.role("combobox", { name: "Reason" }));
      yield* play.click(HtmlLocator.role("option", { name: "Other" }));
      expect(play.root.emitted).toContainEqual({
        _tag: "ValueChanged",
        value: { option: "other", customValue: "" },
      });
      yield* play
        .expect(HtmlLocator.role("textbox", { name: "Your reason" }))
        .toHaveCount(0);
    }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect("emits custom text with the authoritative option identifier", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(SelectWithCustomInput, {
        ...props,
        value: { option: "other", customValue: "" },
      });
      yield* play.type(
        HtmlLocator.role("textbox", { name: "Your reason" }),
        "A new reason",
      );
      expect(play.root.emitted).toContainEqual({
        _tag: "ValueChanged",
        value: { option: "other", customValue: "A new reason" },
      });
    }).pipe(Effect.provide(TestHost.layer())),
  );
});
