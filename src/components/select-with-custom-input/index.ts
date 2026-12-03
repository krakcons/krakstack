import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  SelectWithCustomInputPropsSchema,
  SelectWithCustomInputValueSchema,
  type SelectWithCustomInputSharedProps,
} from "./schema";

export const defaultMessages = {
  en: { placeholder: "Select an option" },
  fr: { placeholder: "Sélectionner une option" },
};
export const selectWithCustomInputPlaceholder = (locale = "en") =>
  (locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en)
    .placeholder;
export const getSelectedOption = (props: SelectWithCustomInputSharedProps) =>
  props.options.find((option) => option.value === props.value?.option);
export const optionChange = (
  props: SelectWithCustomInputSharedProps,
  next: string | null,
) => {
  const option = props.options.find((option) => option.value === next);
  if (
    props.disabled ||
    props.readOnly ||
    option?.disabled ||
    (option && option.value === props.value?.option)
  )
    return undefined;
  return option
    ? option.input
      ? { option: option.value, customValue: "" }
      : { option: option.value }
    : null;
};
export const SelectWithCustomInputMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Picked: { value: Schema.NullOr(Schema.String) },
  Edited: { text: Schema.String },
}).annotate({ identifier: "SelectWithCustomInputMessage" });
const Events = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.NullOr(SelectWithCustomInputValueSchema) },
}).annotate({ identifier: "SelectWithCustomInputEvents" });
export const selectWithCustomInputOptions = {
  name: "SelectWithCustomInput",
  props: SelectWithCustomInputPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    focusCustom: Schema.Boolean,
  }).annotate({ identifier: "SelectWithCustomInputModel" }),
  message: SelectWithCustomInputMessage,
  events: Events,
  restore: false,
} as const;
const update: (
  context: Component.Update<
    typeof selectWithCustomInputOptions.model.Type,
    typeof SelectWithCustomInputMessage.Type,
    typeof Events.Type,
    typeof selectWithCustomInputOptions.props.Type
  >,
  message: typeof SelectWithCustomInputMessage.Type,
) =>
  | typeof selectWithCustomInputOptions.model.Type
  | Component.Step<
      typeof selectWithCustomInputOptions.model.Type,
      typeof SelectWithCustomInputMessage.Type,
      typeof Events.Type
    > = Component.define(selectWithCustomInputOptions).update({
  Opened: ($) => $.evolve({ open: true, focusCustom: false }),
  Closed: ($) => $.evolve({ open: false }),
  Picked: ($, { value }) => {
    const next = optionChange($.props, value);
    return next === undefined
      ? $.evolve({ open: false })
      : $.evolve({
          open: false,
          focusCustom: next?.customValue !== undefined,
        }).emit(Events.ValueChanged({ value: next }));
  },
  Edited: ($, { text }) => {
    const selected = getSelectedOption($.props);
    return selected?.input && !$.props.disabled && !$.props.readOnly
      ? $.set($.model).emit(
          Events.ValueChanged({
            value: { option: selected.value, customValue: text },
          }),
        )
      : $.model;
  },
});

export const selectWithCustomInputBehaviours = {
  init: () => ({ open: false, focusCustom: false }),
  update,
};
