import { Effect, Redacted, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Check, LoaderCircle, RotateCcw } from "@/lib/lucide-effect";
import { getAsyncActionButtonMessages } from "@/components/async-action-button/index";
import { resolveImageCropEditorClasses } from "../classes";
import {
  ImageCropMessage as Message,
  exportCropPng,
  getImageCropGeometry,
  getImageCropMessages,
  imageCropEditorBehaviours,
  imageCropEditorOptions,
  imageCropTransform,
} from "../index";
import { ImageCropStateSchema } from "../schema";

export { defaultCrop, getImageCropGeometry, ImageCropEvents } from "../index";
export { ImageCropBlob, ImageCropStateSchema } from "../schema";
export type {
  ImageCropEditorSharedProps as ImageCropEditorProps,
  ImageCropEditorMessages,
  ImageCropState,
} from "../schema";

const ObserveImage = Mount.make(
  "ImageCropObserveImage",
  {},
  (image: HTMLImageElement) =>
    Effect.tryPromise(() => image.decode()).pipe(
      Effect.match({
        onSuccess: () =>
          Message.Loaded({
            size: { width: image.naturalWidth, height: image.naturalHeight },
          }),
        onFailure: () => Message.Loaded({ size: null }),
      }),
    ),
);
const ExportCrop = Mount.make(
  "ImageCropExport",
  {
    args: {
      value: ImageCropStateSchema,
      aspectRatio: Schema.Number,
      maxOutputSize: Schema.Number,
    },
  },
  (image: HTMLImageElement, { value, aspectRatio, maxOutputSize }) =>
    Effect.tryPromise(() =>
      exportCropPng(image, value, aspectRatio, maxOutputSize),
    ).pipe(
      Effect.match({
        onSuccess: (blob) =>
          Message.ExportSucceeded({ blob: Redacted.make(blob) }),
        onFailure: () => Message.ExportFailed(),
      }),
    ),
);

const ObserveDrag = Mount.makeStream(
  "ImageCropObserveDrag",
  {},
  (svg: SVGSVGElement) =>
    Stream.fromEventListener<PointerEvent>(svg, "pointermove").pipe(
      Stream.map((event) =>
        Message.Dragged({
          pointer: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          width: svg.getBoundingClientRect().width,
        }),
      ),
    ),
);

const CropSession = Html.component({
  ...imageCropEditorOptions,
  name: "ImageCropSession",
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...imageCropEditorBehaviours,
  view: (h, { size, loaded, exportStatus }) => {
    const imageCropEditorClasses = resolveImageCropEditorClasses(
      h.props.classes,
    );
    const p = h.props;
    const { value, src, aspectRatio = 1, maxOutputSize = 2048 } = p;
    const locale = p.locale ?? h.reads.localeConfig?.locale;
    const copy = getImageCropMessages(locale, p.messages);
    const feedback = getAsyncActionButtonMessages(locale);
    const crop = size
      ? getImageCropGeometry(size.width, size.height, value, aspectRatio)
      : null;
    const pending = exportStatus === "pending";
    const locked = Boolean(p.disabled || !crop || pending);
    const image = h.img
      .class("hidden")
      .attrs({ src, crossorigin: "anonymous", alt: "" });
    return h.div
      .class(p.className ?? "")
      .attr("data-slot", "image-crop-editor")
      .children(
        pending
          ? image.onMount(ExportCrop({ value, aspectRatio, maxOutputSize }))
          : image.onMount(ObserveImage()),
        h.div.class(imageCropEditorClasses.root).children(
          crop && size
            ? h.svg
                .class(imageCropEditorClasses.viewport)
                .attrs({
                  role: "img",
                  "aria-label": p.label,
                  viewBox: `${crop.x} ${crop.y} ${crop.width} ${crop.height}`,
                })
                .style({
                  aspectRatio: String(crop.width / crop.height),
                  cursor: locked ? "default" : "move",
                })
                .onMount(ObserveDrag())
                .on(
                  "pointerdown",
                  ({ button, pointerId, x, y }) =>
                    !locked && button === 0
                      ? Message.DragStarted({ pointer: pointerId, x, y })
                      : undefined,
                  { capturePointer: true },
                )
                .on("pointerup", ({ pointerId }) =>
                  Message.DragEnded({ pointer: pointerId }),
                )
                .on("pointercancel", ({ pointerId }) =>
                  Message.DragEnded({ pointer: pointerId }),
                )
                .children(
                  h.image.attrs({
                    href: src,
                    width: String(size.width),
                    height: String(size.height),
                    transform: imageCropTransform(
                      size.width,
                      size.height,
                      value.rotation,
                    ),
                  }),
                )
            : h.p
                .attr("role", loaded ? "alert" : "status")
                .children(loaded ? copy.loadError : copy.loading),
          h.p.class(imageCropEditorClasses.hint).children(copy.help),
          h.fieldset
            .class(imageCropEditorClasses.controls)
            .attr("disabled", locked ? "" : undefined)
            .children(
              (["zoom", "x", "y"] as const).map((control) =>
                h.label
                  .key(control)
                  .class(imageCropEditorClasses.control)
                  .children(
                    control === "zoom"
                      ? copy.zoom
                      : control === "x"
                        ? copy.horizontal
                        : copy.vertical,
                    // Match React's native range behavior and fieldset disabling;
                    // Kit Slider would introduce separate pointer and keyboard handling.
                    h.input
                      .class(imageCropEditorClasses.slider)
                      .attrs({
                        type: "range",
                        min: control === "zoom" ? "1" : "0",
                        max: control === "zoom" ? "4" : "100",
                        step: control === "zoom" ? "0.01" : "1",
                      })
                      .value(String(value[control]))
                      .on("input", ({ value }) =>
                        Message.SliderChanged({
                          control,
                          value: Number(value),
                        }),
                      ),
                  ),
              ),
              h.div.class(imageCropEditorClasses.actions).children(
                Button(h, {
                  variant: "outline",
                  props: { type: "button" },
                  onPress: Message.Rotated(),
                }).children(copy.rotate),
                Button(h, {
                  variant: "outline",
                  props: { type: "button" },
                  onPress: Message.Reset(),
                }).children(copy.reset),
              ),
            ),
          h.div.class("grid justify-items-start gap-2").children(
            Button(h, {
              props: { type: "button", disabled: locked },
              onPress: Message.Exported(),
            })
              .attr("aria-busy", pending ? "true" : "false")
              .children(
                pending
                  ? LoaderCircle(h, { className: "motion-safe:animate-spin" })
                  : exportStatus === "success"
                    ? Check(h)
                    : exportStatus === "error"
                      ? RotateCcw(h)
                      : false,
                pending
                  ? feedback.pending
                  : exportStatus === "success"
                    ? feedback.success
                    : exportStatus === "error"
                      ? feedback.retry
                      : copy.export,
              ),
            h.p
              .attr("role", "status")
              .class(
                exportStatus === "error"
                  ? "text-destructive text-sm"
                  : "sr-only",
              )
              .children(
                pending
                  ? feedback.pending
                  : exportStatus === "success"
                    ? feedback.success
                    : exportStatus === "error"
                      ? copy.exportError
                      : "",
              ),
          ),
        ),
      );
  },
});

// A different source owns a different browser image, drag session and export scope.
export const ImageCropEditor = Html.component({
  name: "ImageCropEditor",
  props: imageCropEditorOptions.props,
  model: Schema.Null,
  message: imageCropEditorOptions.events,
  events: imageCropEditorOptions.events,
  restore: false,
}).make({
  init: () => null,
  update: {
    ValueChanged: (
      $,
      event,
    ): Component.Step<
      null,
      typeof imageCropEditorOptions.events.Type,
      typeof imageCropEditorOptions.events.Type
    > => $.set(null).emit(event),
    Export: (
      $,
      event,
    ): Component.Step<
      null,
      typeof imageCropEditorOptions.events.Type,
      typeof imageCropEditorOptions.events.Type
    > => $.set(null).emit(event),
  },
  view: (h) =>
    CropSession(h, {
      key: h.props.src,
      props: h.props,
      onEmit: (event) => event,
    }),
});
