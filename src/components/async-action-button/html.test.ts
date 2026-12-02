import { it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing";
import { AsyncActionButton } from "./html";
import { RunAsyncAction } from "./index";

it.effect("renders a non-submit button and announces a failed action", () =>
  Effect.gen(function* () {
    const scene = yield* HtmlScene.make(AsyncActionButton, { label: "Save" });
    const button = HtmlLocator.role("button", { name: "Save" });
    scene.expect(button).toHaveAttribute("type", "button");
    scene.click(button).keepPending(RunAsyncAction);
    scene
      .expect(HtmlLocator.role("button", { name: "Working…" }))
      .toHaveAttribute("aria-busy", "true");
    scene.resolve(RunAsyncAction, { _tag: "Finished", success: false });
    scene
      .expect(HtmlLocator.role("status"))
      .toHaveText("The action failed. Please try again.");
    scene.expect(HtmlLocator.role("button", { name: "Try again" })).toExist();
  }),
);
