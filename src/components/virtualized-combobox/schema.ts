import { Predicate, Schema, Struct } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { virtualizedComboboxClasses } from "./classes";

const Icon = Schema.declare(
  (
    value,
  ): value is <Msg>(
    h: Html.H<Msg>,
    options: { size: number },
  ) => View.Input<Msg, never> => Predicate.isFunction(value),
).annotate({ identifier: "VirtualizedComboboxIcon" });

export const VirtualizedComboboxOptionSchema = Schema.Struct({
  value: Schema.String.pipe(Schema.mutableKey),
  label: Schema.String.pipe(Schema.mutableKey),
  description: Schema.optionalKey(Schema.String),
  imageSrc: Schema.optionalKey(Schema.String),
  icon: Schema.optionalKey(Icon),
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
  triggerIcon: Schema.optionalKey(Icon),
  itemHeight: Schema.optionalKey(Schema.Int.check(Schema.isGreaterThan(0))),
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
