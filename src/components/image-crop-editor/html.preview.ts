import { Effect, Redacted, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { ImageCropEditor, ImageCropEvents } from "./html";
import { defaultCrop } from "./index";
import { cropPreviewSource } from "./index.preview";
import { ImageCropBlob, ImageCropStateSchema } from "./schema";

const ShowResult = Mount.make(
  "ImageCropShowResult",
  { args: { blob: ImageCropBlob } },
  (image: HTMLImageElement, _, changes) =>
    Effect.gen(function* () {
      let url: string | undefined;
      yield* Effect.addFinalizer(() =>
        Effect.sync(() => {
          if (url) URL.revokeObjectURL(url);
        }),
      );
      yield* changes.pipe(
        Stream.runForEach(({ blob }) =>
          Effect.sync(() => {
            if (url) URL.revokeObjectURL(url);
            url = URL.createObjectURL(Redacted.value(blob));
            image.src = url;
          }),
        ),
      );
      return Component.noop;
    }),
);

const Model = Schema.Struct({
  value: ImageCropStateSchema,
  blob: Schema.NullOr(ImageCropBlob),
}).annotate({ identifier: "ImageCropPreviewModel" });

export const Preview = Html.component({
  name: "ImageCropPreview",
  model: Model,
  message: ImageCropEvents,
  restore: false,
}).make({
  init: (): typeof Model.Type => ({ value: defaultCrop, blob: null }),
  update: {
    ValueChanged: ($, { value }) => $.evolve({ value }),
    Export: ($, { blob }) => $.evolve({ blob }),
  },
  view: (h, { value, blob }) =>
    h.div.class("grid gap-4").children(
      ImageCropEditor(h, {
        props: {
          src: cropPreviewSource,
          label: m.new_components_crop(),
          locale: getLocale(),
          value,
        },
        onEmit: (event) => event,
      }),
      blob &&
        h.figure
          .class("grid gap-2")
          .children(
            h.img
              .class("size-32 rounded-lg border")
              .attr("alt", m.new_components_crop_result())
              .onMount(ShowResult({ blob })),
            h.figcaption
              .class("text-muted-foreground text-sm")
              .children(m.new_components_crop_result()),
          ),
    ),
});
