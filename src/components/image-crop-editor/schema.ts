import { Schema, Struct } from "effect";
import { imageCropEditorClasses } from "./classes";

export const ImageCropStateSchema = Schema.Struct({
  x: Schema.Number,
  y: Schema.Number,
  zoom: Schema.Number,
  rotation: Schema.Literals([0, 90, 180, 270]),
}).annotate({ identifier: "ImageCropState" });
export type ImageCropState = typeof ImageCropStateSchema.Type;

const Overrides = Schema.Struct({
  zoom: Schema.optional(Schema.String),
  horizontal: Schema.optional(Schema.String),
  vertical: Schema.optional(Schema.String),
  rotate: Schema.optional(Schema.String),
  reset: Schema.optional(Schema.String),
  export: Schema.optional(Schema.String),
  loading: Schema.optional(Schema.String),
  loadError: Schema.optional(Schema.String),
  help: Schema.optional(Schema.String),
  exportError: Schema.optional(Schema.String),
}).annotate({ identifier: "ImageCropEditorMessageOverrides" });
export type ImageCropEditorMessages = Required<typeof Overrides.Type>;

const ImageCropEditorClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(imageCropEditorClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "ImageCropEditorClassesOverrides" });

export type ImageCropEditorClassesOverrides =
  typeof ImageCropEditorClassesOverridesSchema.Type;

export const ImageCropEditorPropsSchema = Schema.Struct({
  classes: Schema.optional(ImageCropEditorClassesOverridesSchema),
  src: Schema.String,
  label: Schema.String,
  value: ImageCropStateSchema,
  aspectRatio: Schema.optional(Schema.Number),
  maxOutputSize: Schema.optional(Schema.Number),
  disabled: Schema.optional(Schema.Boolean),
  className: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(Schema.Record(Schema.String, Overrides)),
}).annotate({ identifier: "ImageCropEditorProps" });
export type ImageCropEditorSharedProps = typeof ImageCropEditorPropsSchema.Type;

export const ImageCropBlob = Schema.Redacted(
  Schema.declare<Blob>(
    (value): value is Blob =>
      typeof Blob !== "undefined" && value instanceof Blob,
  ),
).annotate({ identifier: "ImageCropBlob" });
