import { it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing";
import { ColorPicker } from "./html";

it.effect(
  "keeps incomplete HEX text editable and resets it without losing the last valid color",
  () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(ColorPicker, {
        defaultValue: "#123456",
      });
      const field = HtmlLocator.role("textbox", { name: "HEX color" });
      scene
        .type(field, "abc")
        .emitted({ _tag: "ValueChanged", value: "#AABBCC" })
        .type(field, "#F");
      scene.expect(field).toHaveAttribute("aria-invalid", "true");
      scene.keydown(field, "Escape");
      scene.expect(field).toHaveValue("#AABBCC");
    }),
);
