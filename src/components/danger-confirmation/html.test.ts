import { it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing";
import { Dialog, DialogEvents } from "effect/ui/kit";
import { DangerConfirmation } from "./html";

it.effect("offers an accessible confirmation without requiring a phrase", () =>
  Effect.gen(function* () {
    const scene = yield* HtmlScene.make(DangerConfirmation, {
      title: "Delete workspace?",
      description: "This cannot be undone.",
      triggerLabel: "Delete workspace",
    });

    scene
      .childEmit(Dialog, DialogEvents.RequestedOpen({ triggerId: null }))
      .expect(HtmlLocator.role("alertdialog", { name: "Delete workspace?" }))
      .toExist()
      .expect(HtmlLocator.role("textbox"))
      .toBeAbsent()
      .expect(HtmlLocator.role("button", { name: "Confirm deletion" }))
      .toExist();
  }),
);
