import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  ImageCropBlob,
  ImageCropEditorPropsSchema,
  ImageCropStateSchema,
  type ImageCropEditorSharedProps,
  type ImageCropState,
} from "./schema";

const defaultMessages = {
  en: {
    zoom: "Zoom",
    horizontal: "Horizontal position",
    vertical: "Vertical position",
    rotate: "Rotate 90°",
    reset: "Reset crop",
    export: "Export image",
    loading: "Loading image…",
    loadError:
      "The image could not be loaded. Check the source and its cross-origin policy.",
    help: "Drag to position the image, or use the position and zoom sliders with the arrow keys.",
    exportError:
      "Could not export the image. Check image permissions and try again.",
  },
  fr: {
    zoom: "Zoom",
    horizontal: "Position horizontale",
    vertical: "Position verticale",
    rotate: "Pivoter de 90°",
    reset: "Réinitialiser le cadrage",
    export: "Exporter l’image",
    loading: "Chargement de l’image…",
    loadError:
      "Impossible de charger l’image. Vérifiez sa source et sa politique d’accès interorigine.",
    help: "Faites glisser l’image ou utilisez les curseurs de position et de zoom avec les touches fléchées.",
    exportError:
      "Impossible d’exporter l’image. Vérifiez les autorisations de l’image et réessayez.",
  },
};
export const getImageCropMessages = (
  locale = "en",
  messages?: ImageCropEditorSharedProps["messages"],
) => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});
export const defaultCrop: ImageCropState = {
  x: 50,
  y: 50,
  zoom: 1,
  rotation: 0,
};
export const rotateCrop = (value: ImageCropState): ImageCropState => ({
  ...value,
  rotation:
    value.rotation === 0
      ? 90
      : value.rotation === 90
        ? 180
        : value.rotation === 180
          ? 270
          : 0,
});
export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));

/** Coordinates are in rotated source pixels; x/y state is a percentage of available travel. */
export const getImageCropGeometry = (
  width: number,
  height: number,
  value: ImageCropState,
  aspectRatio = 1,
) => {
  const rotated = value.rotation === 90 || value.rotation === 270;
  const sourceWidth = rotated ? height : width;
  const sourceHeight = rotated ? width : height;
  const ratio = clamp(aspectRatio, 0.1, 10);
  const cropWidth =
    Math.min(sourceWidth, sourceHeight * ratio) / clamp(value.zoom, 1, 4);
  const cropHeight = cropWidth / ratio;
  return {
    x: ((sourceWidth - cropWidth) * clamp(value.x, 0, 100)) / 100,
    y: ((sourceHeight - cropHeight) * clamp(value.y, 0, 100)) / 100,
    width: cropWidth,
    height: cropHeight,
    sourceWidth,
    sourceHeight,
  };
};

export const imageCropTransform = (
  width: number,
  height: number,
  rotation: ImageCropState["rotation"],
) =>
  rotation === 90
    ? `translate(${height} 0) rotate(90)`
    : rotation === 180
      ? `translate(${width} ${height}) rotate(180)`
      : rotation === 270
        ? `translate(0 ${width}) rotate(270)`
        : undefined;

export const dragImageCrop = (
  value: ImageCropState,
  crop: ReturnType<typeof getImageCropGeometry>,
  viewportWidth: number,
  dx: number,
  dy: number,
): ImageCropState => {
  if (viewportWidth <= 0) return value;
  const scale = viewportWidth / crop.width;
  const travelX = crop.sourceWidth - crop.width;
  const travelY = crop.sourceHeight - crop.height;
  return {
    ...value,
    x: travelX > 0 ? clamp(value.x - (dx / scale / travelX) * 100, 0, 100) : 50,
    y: travelY > 0 ? clamp(value.y - (dy / scale / travelY) * 100, 0, 100) : 50,
  };
};

export const exportCropPng = (
  image: HTMLImageElement,
  value: ImageCropState,
  aspectRatio = 1,
  maxOutputSize = 2048,
): Promise<Blob> => {
  const { naturalWidth: width, naturalHeight: height } = image;
  const crop = getImageCropGeometry(width, height, value, aspectRatio);
  const canvas = image.ownerDocument.createElement("canvas");
  const scale = Math.min(
    1,
    clamp(maxOutputSize, 1, 8192) / Math.max(crop.width, crop.height),
  );
  canvas.width = Math.max(1, Math.round(crop.width * scale));
  canvas.height = Math.max(1, Math.round(crop.height * scale));
  const context = canvas.getContext("2d");
  if (!context || !width || !height)
    return Promise.reject(new Error("CanvasUnavailable"));
  context.scale(canvas.width / crop.width, canvas.height / crop.height);
  context.translate(-crop.x, -crop.y);
  if (value.rotation === 90) {
    context.translate(height, 0);
    context.rotate(Math.PI / 2);
  }
  if (value.rotation === 180) {
    context.translate(width, height);
    context.rotate(Math.PI);
  }
  if (value.rotation === 270) {
    context.translate(0, width);
    context.rotate(-Math.PI / 2);
  }
  context.drawImage(image, 0, 0);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("ImageEncodingFailed")),
      "image/png",
    ),
  );
};

const Size = Schema.Struct({ width: Schema.Int, height: Schema.Int }).annotate({
  identifier: "ImageCropSize",
});
const Drag = Schema.Struct({
  pointer: Schema.Int,
  x: Schema.Number,
  y: Schema.Number,
  value: ImageCropStateSchema,
}).annotate({ identifier: "ImageCropDrag" });
export const ImageCropMessage = UiSchema.TaggedEnum({
  Loaded: { size: Schema.NullOr(Size) },
  SliderChanged: {
    control: Schema.Literals(["x", "y", "zoom"]),
    value: Schema.Number,
  },
  Rotated: {},
  Reset: {},
  Exported: {},
  ExportFailed: {},
  ExportSucceeded: { blob: ImageCropBlob },
  DragStarted: { pointer: Schema.Int, x: Schema.Number, y: Schema.Number },
  Dragged: {
    pointer: Schema.Int,
    x: Schema.Number,
    y: Schema.Number,
    width: Schema.Number,
  },
  DragEnded: { pointer: Schema.Int },
}).annotate({ identifier: "ImageCropMessage" });
export const ImageCropEvents = UiSchema.TaggedEnum({
  ValueChanged: { value: ImageCropStateSchema },
  Export: { blob: ImageCropBlob },
}).annotate({ identifier: "ImageCropEvents" });

export const imageCropEditorOptions = {
  name: "ImageCropEditor",
  props: ImageCropEditorPropsSchema,
  model: Schema.Struct({
    size: Schema.NullOr(Size),
    loaded: Schema.Boolean,
    exportStatus: Schema.Literals(["idle", "pending", "success", "error"]),
    drag: Schema.NullOr(Drag),
  }).annotate({ identifier: "ImageCropEditorModel" }),
  message: ImageCropMessage,
  events: ImageCropEvents,
  restore: false,
} as const;
type Model = typeof imageCropEditorOptions.model.Type;
type Message = typeof ImageCropMessage.Type;
type Event = typeof ImageCropEvents.Type;
type Context = Component.Update<
  Model,
  Message,
  Event,
  ImageCropEditorSharedProps
>;
type Step = Component.Step<Model, Message, Event>;
const locked = ({ model, props }: Context) =>
  props.disabled || !model.size || model.exportStatus === "pending";
const change = ($: Context, value: ImageCropState): Model | Step =>
  locked($)
    ? $.model
    : $.set($.model).emit(ImageCropEvents.ValueChanged({ value }));

export const imageCropEditorBehaviours: {
  init: () => Model;
  update: (context: Context, message: Message) => Model | Step;
} = {
  init: (): Model => ({
    size: null,
    loaded: false,
    exportStatus: "idle",
    drag: null,
  }),
  update: Component.define(imageCropEditorOptions).update({
    Loaded: ($, { size }): Model | Step => $.evolve({ size, loaded: true }),
    SliderChanged: ($, { control, value }) =>
      change($, { ...$.props.value, [control]: value }),
    Rotated: ($) => change($, rotateCrop($.props.value)),
    Reset: ($) => change($, defaultCrop),
    Exported: ($) =>
      locked($) ? $.model : $.evolve({ exportStatus: "pending", drag: null }),
    ExportFailed: ($) => $.evolve({ exportStatus: "error" }),
    ExportSucceeded: ($, { blob }): Step =>
      $.evolve({ exportStatus: "success" }).emit(
        ImageCropEvents.Export({ blob }),
      ),
    DragStarted: ($, { pointer, x, y }) =>
      locked($) || $.model.drag
        ? $.model
        : $.evolve({ drag: { pointer, x, y, value: $.props.value } }),
    Dragged: ($, { pointer, x, y, width }): Model | Step => {
      const { drag, size } = $.model;
      if (!size || !drag || drag.pointer !== pointer) return $.model;
      const crop = getImageCropGeometry(
        size.width,
        size.height,
        drag.value,
        $.props.aspectRatio,
      );
      return change(
        $,
        dragImageCrop(drag.value, crop, width, x - drag.x, y - drag.y),
      );
    },
    DragEnded: ($, { pointer }) =>
      $.model.drag?.pointer === pointer ? $.evolve({ drag: null }) : $.model,
  }),
};
