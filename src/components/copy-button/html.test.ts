import { it } from "@effect/vitest";
import { Effect, Redacted } from "effect";
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing";
import { CopyButton, WriteClipboard } from "./html";
import {
  CopyButtonEvent,
  CopyButtonMessage,
  ResetClipboardFeedback,
} from "./index";

it.effect("announces clipboard failure without renaming the HTML button", () =>
  Effect.gen(function* () {
    const scene = yield* HtmlScene.make(CopyButton, {
      value: Redacted.make("example"),
      valueDescription: "command",
    });
    const button = HtmlLocator.role("button", { name: "Copy command" });
    scene.click(button).resolve(
      WriteClipboard,
      CopyButtonMessage.Finished({ success: false }),
    );
    scene.emitted(CopyButtonEvent.CopyFailed({}));
    scene.expect(button).toExist();
    scene.expect(HtmlLocator.role("status")).toHaveText("Copy failed: command");
    scene.resolve(ResetClipboardFeedback, CopyButtonMessage.Reset());
    scene.expect(HtmlLocator.role("status")).toHaveText("");
  }),
);
