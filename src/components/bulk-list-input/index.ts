import { Redacted, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { BulkListInputPropsSchema } from "./schema";

export type BulkListResult = { items: string[]; duplicates: number };

/** Text tokenization, not CSV parsing or domain validation. */
export const parseBulkList = (
  text: string,
  options: { separator?: RegExp; normalize?: (value: string) => string } = {},
): BulkListResult => {
  const values = text
    .split(options.separator ?? /[,\r\n]+/)
    .map((value) => value.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const items = values.filter((value) => {
    const key = options.normalize?.(value) ?? value;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { items, duplicates: values.length - items.length };
};

export const BulkListInputEvents = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
  FilesSelected: { files: Schema.Redacted(Schema.Array(Schema.File)) },
});
export const BulkListInputMessage = UiSchema.TaggedEnum({
  Edited: { value: Schema.String },
  FilesProvided: {
    files: Schema.Redacted(Schema.Array(Schema.File)),
    reset: Schema.Boolean,
  },
});
export const bulkListInputOptions = {
  name: "BulkListInput",
  props: BulkListInputPropsSchema,
  model: Schema.Int,
  message: BulkListInputMessage,
  events: BulkListInputEvents,
  restore: false,
} as const;

const update: (
  context: Component.Update<
    typeof bulkListInputOptions.model.Type,
    typeof BulkListInputMessage.Type,
    typeof BulkListInputEvents.Type,
    typeof bulkListInputOptions.props.Type
  >,
  message: typeof BulkListInputMessage.Type,
) =>
  | typeof bulkListInputOptions.model.Type
  | Component.Step<
      typeof bulkListInputOptions.model.Type,
      typeof BulkListInputMessage.Type,
      typeof BulkListInputEvents.Type
    > = Component.define(bulkListInputOptions).update({
  Edited: ($, { value }) =>
    $.props.disabled || $.props.readOnly
      ? $.model
      : $.set($.model).emit(BulkListInputEvents.ValueChanged({ value })),
  FilesProvided: ($, { files, reset }) =>
    !$.props.files ||
    $.props.files.disabled ||
    $.props.disabled ||
    $.props.readOnly ||
    !Redacted.value(files).length
      ? $.model
      : $.set($.model + Number(reset)).emit(
          BulkListInputEvents.FilesSelected({ files }),
        ),
});

export const bulkListInputBehaviours = {
  init: () => 0,
  update,
};
