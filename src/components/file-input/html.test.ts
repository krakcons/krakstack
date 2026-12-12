import { expect, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { Html } from "effect/ui/html";
import { HtmlLocator, HtmlPlay, HtmlScene } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { FileInput } from "./html";

it.effect("rejects a dropped file that does not match accept", () =>
  Effect.gen(function* () {
    let changed = false;
    const Picker = Html.component({
      name: "FileInputTest",
      model: Schema.Null,
      message: Schema.Never,
    }).make({
      init: () => null,
      update: () => null,
      view: (h) =>
        FileInput(h, {
          props: {
            id: "document",
            name: "document",
            title: "Document",
            accept: "application/pdf",
            locale: "en",
          },
          onEmit: (event) => {
            if (event._tag === "Change") changed = true;
            return undefined;
          },
        }),
    });
    const play = yield* HtmlPlay.make(Picker, {});
    yield* play.drop(HtmlLocator.label("Choose file"), {
      files: [new File(["zip"], "course.zip", { type: "application/zip" })],
    });
    yield* play.expect(HtmlLocator.role("alert")).toExist();
    expect(changed).toBe(false);
  }).pipe(Effect.provide(TestHost.layer())),
);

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
