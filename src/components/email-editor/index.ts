import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { EmailDocument, type EmailElement } from "@/lib/email-document/schema";
import {
  emailElementTypes,
  newEmailElement,
  type EmailElementType,
} from "@/lib/email-document/model";
import { RichTextDocument } from "@/lib/email-document/legacy-rich-text/schema";
import { richTextPlainText } from "@/lib/email-document/legacy-rich-text/model";
import { defaultMessages } from "./labels";
import {
  EmailEditorPropsSchema,
  type EmailEditorMessages,
  type EmailEditorSharedProps,
} from "./schema";

export const emailEditorMessages = (
  locale: string,
  messages?: EmailEditorSharedProps["messages"],
) => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const fonts = {
  sans: "Arial, sans-serif",
  serif: "Georgia, serif",
  mono: "'Courier New', monospace",
};

export const createElement = (
  type: EmailElementType,
  id: string,
  copy: Pick<EmailEditorMessages, "newText" | "newButton" | "newImage">,
  variables: NonNullable<EmailEditorSharedProps["variables"]>,
) =>
  newEmailElement(type, {
    id,
    text: copy.newText,
    button: copy.newButton,
    imageAlt: copy.newImage,
    codeVariable:
      variables.find(({ key }) => key === "code")?.key ??
      variables.find(({ type }) => type === "text")?.key,
    urlVariable: variables.find(({ type }) => type === "url")?.key,
  });

export const replaceElement = (
  value: EmailDocument,
  element: EmailElement,
): EmailDocument => ({
  ...value,
  elements: value.elements.map((item) =>
    item.id === element.id ? element : item,
  ),
});
export const duplicateElement = (
  value: EmailDocument,
  target: string,
  id: string,
): EmailDocument => ({
  ...value,
  elements: value.elements.flatMap((item) =>
    item.id === target ? [item, { ...item, id }] : [item],
  ),
});
export const removeElement = (
  value: EmailDocument,
  target: string,
): EmailDocument => ({
  ...value,
  elements: value.elements.filter(({ id }) => id !== target),
});
export const moveElement = (
  value: EmailDocument,
  source: string,
  target: string,
): EmailDocument => {
  const from = value.elements.findIndex(({ id }) => id === source);
  const to = value.elements.findIndex(({ id }) => id === target);
  if (from < 0 || to < 0 || from === to) return value;
  const elements = [...value.elements];
  const [element] = elements.splice(from, 1);
  if (!element) return value;
  elements.splice(to, 0, element);
  return { ...value, elements };
};
export const initialActive = (value: EmailDocument) =>
  value.elements.find(({ type }) => type === "text")?.id ?? null;

export const EmailEditorEvents = UiSchema.TaggedEnum({
  Changed: { value: EmailDocument },
}).annotate({ identifier: "EmailEditorEvents" });

export const EmailEditorMessage = UiSchema.TaggedEnum({
  Mode: { mode: Schema.Literals(["design", "preview"]) },
  SetDesignPopover: {
    popover: Schema.Literals(["add", "branding"]),
    open: Schema.Boolean,
  },
  Select: { id: Schema.String },
  Close: {},
  Add: {
    id: Schema.String,
    kind: Schema.Literals(emailElementTypes),
    text: Schema.String,
    button: Schema.String,
    image: Schema.String,
  },
  Duplicate: { id: Schema.String, target: Schema.String },
  Remove: { id: Schema.String },
  Move: { source: Schema.String, target: Schema.String },
  Content: { id: Schema.String, content: RichTextDocument },
  Header: {
    key: Schema.Literals(["subject", "preview"]),
    content: RichTextDocument,
  },
  Appearance: {
    key: Schema.Literals([
      "background",
      "surface",
      "primary",
      "primaryText",
      "text",
      "font",
    ]),
    value: Schema.String,
  },
  Setting: {
    id: Schema.String,
    key: Schema.Literals([
      "alignment",
      "paddingTop",
      "paddingBottom",
      "label",
      "destination",
      "url",
      "variable",
      "src",
      "alt",
      "width",
      "height",
    ]),
    value: Schema.String,
  },
}).annotate({ identifier: "EmailEditorMessage" });

export const emailEditorOptions = {
  name: "EmailEditor",
  props: EmailEditorPropsSchema,
  model: Schema.Struct({
    active: Schema.NullOr(Schema.String),
    settingsOpen: Schema.Boolean,
    mode: Schema.Literals(["design", "preview"]),
    designPopover: Schema.NullOr(Schema.Literals(["add", "branding"])),
  }).annotate({ identifier: "EmailEditorModel" }),
  message: EmailEditorMessage,
  events: EmailEditorEvents,
  restore: false,
} as const;

type Model = typeof emailEditorOptions.model.Type;
type Message = typeof EmailEditorMessage.Type;
type Event = typeof EmailEditorEvents.Type;

const update: (
  context: Component.Update<Model, Message, Event, EmailEditorSharedProps>,
  message: Message,
) => Model | Component.Step<Model, Message, Event> = Component.define(
  emailEditorOptions,
).update({
  Mode: ($, { mode }) => $.evolve({ mode, designPopover: null }),
  SetDesignPopover: ($, { popover, open }) =>
    $.evolve({
      designPopover: open
        ? popover
        : $.model.designPopover === popover
          ? null
          : $.model.designPopover,
    }),
  Select: ($, { id }) =>
    $.props.disabled ? $.model : $.evolve({ active: id, settingsOpen: true }),
  Close: ($) => $.evolve({ settingsOpen: false }),
  Add: ($, { kind, id, text, button, image }) =>
    $.props.disabled || $.props.value.elements.length >= 40
      ? $.model
      : $.evolve({ active: id, designPopover: null }).emit(
          EmailEditorEvents.Changed({
            value: {
              ...$.props.value,
              elements: [
                ...$.props.value.elements,
                createElement(
                  kind,
                  id,
                  { newText: text, newButton: button, newImage: image },
                  $.props.variables ?? [],
                ),
              ],
            },
          }),
        ),
  Duplicate: ($, { id, target }) =>
    $.props.disabled || $.props.value.elements.length >= 40
      ? $.model
      : $.evolve({ active: id }).emit(
          EmailEditorEvents.Changed({
            value: duplicateElement($.props.value, target, id),
          }),
        ),
  Remove: ($, { id }) =>
    $.props.disabled
      ? $.model
      : $.evolve({ active: null, settingsOpen: false }).emit(
          EmailEditorEvents.Changed({
            value: removeElement($.props.value, id),
          }),
        ),
  Move: ($, { source, target }) => {
    const value = moveElement($.props.value, source, target);
    return $.props.disabled || value === $.props.value
      ? $.model
      : $.set($.model).emit(EmailEditorEvents.Changed({ value }));
  },
  Content: ($, { id, content }) => {
    const element = $.props.value.elements.find((item) => item.id === id);
    return $.props.disabled || element?.type !== "text"
      ? $.model
      : $.set($.model).emit(
          EmailEditorEvents.Changed({
            value: replaceElement($.props.value, { ...element, content }),
          }),
        );
  },
  Header: ($, { key, content }) =>
    $.props.disabled
      ? $.model
      : $.set($.model).emit(
          EmailEditorEvents.Changed({
            value: { ...$.props.value, [key]: richTextPlainText(content) },
          }),
        ),
  Appearance: ($, { key, value }) =>
    $.props.disabled
      ? $.model
      : $.set($.model).emit(
          EmailEditorEvents.Changed({
            value: {
              ...$.props.value,
              appearance: { ...$.props.value.appearance, [key]: value },
            },
          }),
        ),
  Setting: ($, { id, key, value }) => {
    const element = $.props.value.elements.find((item) => item.id === id);
    if ($.props.disabled || !element) return $.model;
    const updated =
      key === "destination" && element.type === "button"
        ? {
            ...element,
            destination:
              value === "__url"
                ? { type: "url" as const, url: "https://example.com" }
                : { type: "variable" as const, key: value },
          }
        : key === "url" && element.type === "button"
          ? { ...element, destination: { type: "url" as const, url: value } }
          : {
              ...element,
              [key]:
                key === "width" ||
                key === "height" ||
                key === "paddingTop" ||
                key === "paddingBottom"
                  ? value === ""
                    ? 0
                    : Number(value)
                  : value,
            };
    return $.set($.model).emit(
      EmailEditorEvents.Changed({
        value: replaceElement($.props.value, updated),
      }),
    );
  },
});

export const emailEditorBehaviours = {
  init: ({ props }: { props: EmailEditorSharedProps }): Model => ({
    designPopover: null,
    active: initialActive(props.value),
    settingsOpen: false,
    mode: "design",
  }),
  update,
};
