import { expect, it } from "@effect/vitest";
import { Effect, Redacted, Schema } from "effect";
import { Html } from "effect/ui/html";
import { HtmlLocator, HtmlPlay, HtmlScene } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { FileInput } from "./html";

it.effect("rejects unsupported drops and accepts a matching file", () =>
  Effect.gen(function* () {
    const changed: File[] = [];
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
            if (event._tag === "Change")
              changed.push(Redacted.value(event.file));
            return undefined;
          },
        }),
    });
    const play = yield* HtmlPlay.make(Picker, {});
    yield* play.drop(HtmlLocator.label("Choose file"), {
      files: [new File(["zip"], "course.zip", { type: "application/zip" })],
    });
    yield* play.expect(HtmlLocator.role("alert")).toExist();
    expect(changed).toEqual([]);
    const pdf = new File(["pdf"], "document.pdf", { type: "application/pdf" });
    yield* play.drop(HtmlLocator.label("Choose file"), { files: [pdf] });
    yield* play.expect(HtmlLocator.role("alert")).toBeAbsent();
    expect(changed.map((file) => file.name)).toEqual(["document.pdf"]);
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
