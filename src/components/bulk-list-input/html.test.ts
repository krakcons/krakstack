import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { BulkListInput } from "./html";

describe("BulkListInput HTML", () => {
  it.effect(
    "emits unfinished text without normalizing or replacing the controlled value",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(BulkListInput, { value: "Original" });
        const input = HtmlLocator.role("textbox");
        yield* play.type(input, "first,\nfirst, ");
        expect(play.root.emitted).toEqual([
          { _tag: "ValueChanged", value: "first,\nfirst, " },
        ]);
        yield* play.expect(input).toHaveValue("Original");
      }).pipe(Effect.provide(TestHost.layer())),
  );
});
