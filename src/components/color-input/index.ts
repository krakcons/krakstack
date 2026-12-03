import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  ColorPickerPropsSchema,
  HexColorSchema,
  type ColorPickerSharedProps,
} from "./schema";

export const defaultColor = "#2563EB";
export const normalizeHex = (value: string) => {
  const trimmed = value.trim();
  if (!Schema.is(HexColorSchema)(trimmed)) return undefined;
  const hex = trimmed.replace(/^#/, "");
  return `#${(hex.length === 3
    ? hex
        .split("")
        .map((digit) => digit + digit)
        .join("")
    : hex
  ).toUpperCase()}`;
};

const defaultMessages = {
  en: {
    input: "HEX color",
    open: "Choose color",
    saturation: "Saturation and brightness",
    hue: "Hue",
    saturationValue: "Saturation",
    brightnessValue: "Brightness",
  },
  fr: {
    input: "Couleur HEX",
    open: "Choisir une couleur",
    saturation: "Saturation et luminosité",
    hue: "Teinte",
    saturationValue: "Saturation",
    brightnessValue: "Luminosité",
  },
};

export const getColorPickerMessages = (
  locale = "en",
  messages?: ColorPickerSharedProps["messages"],
) => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const ColorPickerMessage = UiSchema.TaggedEnum({
  Edited: { text: Schema.String },
  Picked: { text: Schema.String },
  ResetDraft: {},
}).annotate({ identifier: "ColorPickerMessage" });
export const ColorPickerEvents = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "ColorPickerEvents" });

export const colorPickerOptions = {
  name: "ColorPicker",
  props: ColorPickerPropsSchema,
  model: Schema.Struct({
    internalValue: Schema.String,
    draft: Schema.NullOr(
      Schema.Struct({
        text: Schema.String,
        source: Schema.optional(Schema.String),
      }),
    ),
  }).annotate({ identifier: "ColorPickerModel" }),
  message: ColorPickerMessage,
  events: ColorPickerEvents,
  restore: false,
} as const;

type Model = typeof colorPickerOptions.model.Type;
type Message = typeof ColorPickerMessage.Type;
type Event = typeof ColorPickerEvents.Type;

export const getColorPickerState = (
  value: string | undefined,
  model: Model,
) => {
  const color = normalizeHex(value ?? model.internalValue) ?? defaultColor;
  const draft =
    model.draft &&
    (model.draft.source === value || normalizeHex(model.draft.text) === color)
      ? model.draft.text
      : null;
  return { color, draft };
};

const edited = (
  $: Component.Update<Model, Message, Event, ColorPickerSharedProps>,
  text: string,
  picked: boolean,
): Model | Component.Step<Model, Message, Event> => {
  if ($.props.disabled || $.props.readOnly) return $.model;
  const value = normalizeHex(text);
  const next = {
    internalValue:
      $.props.value === undefined && value ? value : $.model.internalValue,
    draft: picked ? null : { text, source: $.props.value },
  };
  return value && value !== getColorPickerState($.props.value, $.model).color
    ? $.set(next).emit(ColorPickerEvents.ValueChanged({ value }))
    : next;
};

export const colorPickerBehaviours: {
  init: (
    context: Component.Init<Model, Message, Event, ColorPickerSharedProps>,
  ) => Model;
  update: (
    context: Component.Update<Model, Message, Event, ColorPickerSharedProps>,
    message: Message,
  ) => Model | Component.Step<Model, Message, Event>;
} = {
  init: ({
    props,
  }: Component.Init<Model, Message, Event, ColorPickerSharedProps>): Model => ({
    internalValue:
      normalizeHex(props.defaultValue ?? defaultColor) ?? defaultColor,
    draft: null,
  }),
  update: Component.define(colorPickerOptions).update({
    Edited: ($, { text }) => edited($, text, false),
    Picked: ($, { text }) => edited($, text, true),
    ResetDraft: ($) => $.evolve({ draft: null }),
  }),
};
