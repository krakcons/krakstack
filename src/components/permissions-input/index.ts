import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { PermissionsInputProps } from "./schema";

export const PermissionsInputMessage = UiSchema.TaggedEnum({
  Groups: { ids: Schema.Array(Schema.String) },
  Toggle: { id: Schema.String, checked: Schema.Boolean },
  All: { checked: Schema.Boolean },
}).annotate({ identifier: "PermissionsInputMessage" });

const PermissionsInputEvent = UiSchema.TaggedEnum({
  Changed: { ids: Schema.Array(Schema.String), checked: Schema.Boolean },
}).annotate({ identifier: "PermissionsInputEvent" });
export type PermissionsInputChange = Omit<
  typeof PermissionsInputEvent.Type,
  "_tag"
>;

const optionIds = ({ groups }: PermissionsInputProps) => [
  ...new Set(groups.flatMap(({ options }) => options.map(({ id }) => id))),
];

export const selectedCount = (
  options: PermissionsInputProps["groups"][number]["options"],
  selected: PermissionsInputProps["selected"],
) => options.filter(({ id }) => selected[id] === true).length;

export const hasSelection = (props: PermissionsInputProps) =>
  optionIds(props).some((id) => props.selected[id] === true);

export const permissionsInputOptions = {
  name: "PermissionsInput",
  props: PermissionsInputProps,
  model: Schema.Array(Schema.String),
  message: PermissionsInputMessage,
  events: PermissionsInputEvent,
  restore: false,
} as const;

type Model = typeof permissionsInputOptions.model.Type;
type Message = typeof PermissionsInputMessage.Type;
type Events = typeof PermissionsInputEvent.Type;
const update: (
  context: Component.Update<Model, Message, Events, PermissionsInputProps>,
  message: Message,
) => Model | Component.Step<Model, Message, Events, never> = Component.define(
  permissionsInputOptions,
).update({
  Groups: (_, { ids }) => ids,
  Toggle: ($, { id, checked }) =>
    $.props.disabled || !optionIds($.props).includes(id)
      ? $.model
      : $.emit(PermissionsInputEvent.Changed({ ids: [id], checked })),
  All: ($, { checked }) => {
    const ids = optionIds($.props);
    return $.props.disabled || !ids.length
      ? $.model
      : $.emit(PermissionsInputEvent.Changed({ ids, checked }));
  },
});

export const permissionsInputBehaviours = {
  init: ({ props }: { props: PermissionsInputProps }) =>
    props.groups
      .filter(({ options }) => selectedCount(options, props.selected) > 0)
      .map(({ id }) => id),
  update,
};
