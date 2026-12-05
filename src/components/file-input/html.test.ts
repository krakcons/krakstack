import { it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing";
import { FileInput } from "./html";

it.effect("offers a native chooser in the empty drop zone", () =>
  Effect.gen(function* () {
    const scene = yield* HtmlScene.make(FileInput, {
      id: "document",
      name: "document",
      title: "Document",
      locale: "en",
    });
    scene.expect(HtmlLocator.label("Choose file")).toExist();
  }),
);

it.effect("offers to clear the selected file by default", () =>
  Effect.gen(function* () {
    const scene = yield* HtmlScene.make(FileInput, {
      id: "document",
      name: "document",
      title: "Document",
      file: new File(["test"], "document.txt"),
      locale: "en",
    });
    scene
      .expect(HtmlLocator.role("button", { name: "Delete Document" }))
      .toExist();
  }),
);
