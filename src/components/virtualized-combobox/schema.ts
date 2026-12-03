import { Schema, Struct } from "effect";
import { virtualizedComboboxClasses } from "./classes";

export const VirtualizedComboboxOptionSchema = Schema.Struct({
  value: Schema.String.pipe(Schema.mutableKey),
  label: Schema.String.pipe(Schema.mutableKey),
}).annotate({ identifier: "VirtualizedComboboxOption" });

export type VirtualizedComboboxOption<TData = never> =
  typeof VirtualizedComboboxOptionSchema.Type & { data?: TData };

export const VirtualizedComboboxLabelsSchema = Schema.Struct({
  clear: Schema.optionalKey(Schema.String),
  search: Schema.optionalKey(Schema.String),
  selectMore: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "VirtualizedComboboxLabels" });

const VirtualizedComboboxClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(virtualizedComboboxClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "VirtualizedComboboxClassesOverrides" });

export type VirtualizedComboboxClassesOverrides =
  typeof VirtualizedComboboxClassesOverridesSchema.Type;

export const VirtualizedComboboxSharedPropsSchema = Schema.Struct({
  classes: Schema.optional(VirtualizedComboboxClassesOverridesSchema),
  ariaLabel: Schema.String,
  ariaInvalid: Schema.optionalKey(Schema.Boolean),
  contentClassName: Schema.optionalKey(Schema.String),
  disabled: Schema.optionalKey(Schema.Boolean),
  items: Schema.Array(VirtualizedComboboxOptionSchema),
  locale: Schema.optionalKey(Schema.String),
  open: Schema.optionalKey(Schema.Boolean),
  searchValue: Schema.optionalKey(Schema.String),
  triggerId: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "VirtualizedComboboxSharedProps" });

export type VirtualizedComboboxSharedProps =
  typeof VirtualizedComboboxSharedPropsSchema.Type;

const htmlFields = {
  ...VirtualizedComboboxSharedPropsSchema.fields,
  emptyLabel: Schema.String,
  placeholder: Schema.String,
  triggerLabel: Schema.optionalKey(Schema.String),
  filter: Schema.optionalKey(Schema.Literals(["contains", "none"])),
  messages: Schema.optionalKey(
    Schema.Record(
      Schema.String,
      Schema.Struct({
        ...VirtualizedComboboxLabelsSchema.fields,
        selected: Schema.optionalKey(Schema.String),
      }),
    ),
  ),
};

export const VirtualizedComboboxPropsSchema = Schema.Union([
  Schema.Struct({
    ...htmlFields,
    multiple: Schema.optionalKey(Schema.Literal(false)),
    value: Schema.NullOr(VirtualizedComboboxOptionSchema),
  }),
  Schema.Struct({
    ...htmlFields,
    multiple: Schema.Literal(true),
    value: Schema.Array(VirtualizedComboboxOptionSchema),
  }),
]).annotate({ identifier: "VirtualizedComboboxProps" });

export type VirtualizedComboboxProps =
  typeof VirtualizedComboboxPropsSchema.Type;
