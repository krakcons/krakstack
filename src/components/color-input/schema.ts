import { Schema, Struct } from "effect";
import { colorInputClasses } from "./classes";

export const HexColorSchema = Schema.String.check(
  Schema.isPattern(/^#?(?:[\da-f]{3}|[\da-f]{6})$/i),
).annotate({ identifier: "HexColor" });

const MessageOverrides = Schema.Struct({
  input: Schema.optional(Schema.String),
  open: Schema.optional(Schema.String),
  saturation: Schema.optional(Schema.String),
  hue: Schema.optional(Schema.String),
  saturationValue: Schema.optional(Schema.String),
  brightnessValue: Schema.optional(Schema.String),
}).annotate({ identifier: "ColorPickerMessageOverrides" });

const ColorInputClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(colorInputClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "ColorInputClassesOverrides" });

export type ColorInputClassesOverrides =
  typeof ColorInputClassesOverridesSchema.Type;

export const ColorPickerPropsSchema = Schema.Struct({
  classes: Schema.optional(ColorInputClassesOverridesSchema),
  value: Schema.optional(Schema.String),
  defaultValue: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(Schema.Record(Schema.String, MessageOverrides)),
  className: Schema.optional(Schema.String),
  contentClassName: Schema.optional(Schema.String),
  id: Schema.optional(Schema.String),
  name: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean),
  readOnly: Schema.optional(Schema.Boolean),
  required: Schema.optional(Schema.Boolean),
  "aria-label": Schema.optional(Schema.String),
  "aria-describedby": Schema.optional(Schema.String),
  "aria-invalid": Schema.optional(
    Schema.Union([
      Schema.Boolean,
      Schema.Literals(["true", "false", "grammar", "spelling"]),
    ]),
  ),
}).annotate({ identifier: "ColorPickerProps" });

export type ColorPickerSharedProps = typeof ColorPickerPropsSchema.Type;
export type ColorPickerMessages = Required<typeof MessageOverrides.Type>;
export type ColorPickerMessageTranslations = NonNullable<
  ColorPickerSharedProps["messages"]
>;
