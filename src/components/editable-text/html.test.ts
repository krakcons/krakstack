import { describe, expect, it } from "@effect/vitest";
import { Effect, Redacted } from "effect";
import { Component } from "effect/ui";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { EditableText, SaveEditableText } from "./html";

describe("EditableText HTML", () => {
  it.effect("retains rejected drafts and emits only successful saves", () =>
    Effect.gen(function* () {
      const editor = EditableText.pipe(
        Component.provide(
          SaveEditableText.layerFromEffect((value) =>
            value === "Rejected" ? Effect.fail("private failure") : Effect.void,
          ),
        ),
      );
      const play = yield* HtmlPlay.make(editor, {
        label: "Name",
        value: "Original",
      });
      const input = HtmlLocator.role("textbox", { name: "Name" });
      yield* play.click(HtmlLocator.role("button", { name: "Edit Name" }));
      yield* play.type(input, "Rejected");
      yield* play.keydown(input, "Enter");
      yield* play.expect(input).toHaveValue("Rejected");
      expect(play.root.emitted).toHaveLength(0);
      yield* play.type(input, "Accepted");
      yield* play.keydown(input, "Enter");
      yield* play.expect(input).toHaveCount(0);
      expect(play.root.emitted).toEqual([
        { _tag: "Saved", value: Redacted.make("Accepted") },
      ]);
    }).pipe(Effect.provide(TestHost.layer())),
  );
});
