import { Schema } from "effect";
import { Component, UiSchema, View } from "effect/ui";
import { RichTextDocument, RichTextLink } from "@/lib/rich-text/schema";
import {
  RichTextEditorPropsSchema,
  type RichTextEditorSharedProps,
} from "./schema";
import { defaultMessages } from "./labels";

export const richTextEditorMessages = (
  locale: string,
  messages?: RichTextEditorSharedProps["messages"],
) => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const EditorAction = UiSchema.TaggedEnum({
  Format: {
    kind: Schema.Literals([
      "bold",
      "italic",
      "underline",
      "paragraph",
      "heading",
      "bullet",
      "numbered",
      "undo",
      "redo",
      "unlink",
    ]),
  },
  Insert: { key: Schema.String },
  Link: { href: RichTextLink },
}).annotate({ identifier: "RichTextEditorAction" });

export const EditorStatus = Schema.Struct({
  ready: Schema.Boolean,
  undo: Schema.Boolean,
  redo: Schema.Boolean,
  bold: Schema.Boolean,
  italic: Schema.Boolean,
  underline: Schema.Boolean,
  block: Schema.Literals(["paragraph", "heading", "bullet", "numbered"]),
  href: Schema.NullOr(Schema.String),
});

export const RichTextEditorEvents = UiSchema.TaggedEnum({
  Changed: { value: RichTextDocument },
}).annotate({ identifier: "RichTextEditorEvents" });

export const RichTextEditorMessage = UiSchema.TaggedEnum({
  Changed: { value: RichTextDocument },
  Status: { status: EditorStatus },
  Invalid: { invalid: Schema.Boolean },
  Replaced: {},
  SetToolbarPopup: {
    popup: Schema.Literals(["block", "variable"]),
    open: Schema.Boolean,
  },
  ToggleLink: {},
  EditLink: { link: Schema.String },
  ApplyLink: {},
  CloseLink: {},
  Action: { action: EditorAction },
}).annotate({ identifier: "RichTextEditorMessage" });

const modelOptions = {
  name: "RichTextEditor",
  props: RichTextEditorPropsSchema,
  model: Schema.Struct({
    status: EditorStatus,
    invalid: Schema.Boolean,
    toolbarPopup: Schema.NullOr(Schema.Literals(["block", "variable"])),
    linkOpen: Schema.Boolean,
    link: Schema.String,
    linkError: Schema.Boolean,
    request: Schema.NullOr(
      Schema.Struct({ serial: Schema.Int, action: EditorAction }),
    ),
  }).annotate({ identifier: "RichTextEditorModel" }),
  message: RichTextEditorMessage,
  restore: false,
} as const;

export const richTextEditorOptions = {
  ...modelOptions,
  events: RichTextEditorEvents,
} as const;

type Model = typeof modelOptions.model.Type;
type Message = typeof RichTextEditorMessage.Type;
type Event = typeof RichTextEditorEvents.Type;

const transition = (
  model: Model,
  message: Message,
  disabled?: boolean,
): Model => {
  switch (message._tag) {
    case "Changed":
      return model;
    case "Status":
      return { ...model, status: message.status };
    case "Invalid":
      return { ...model, invalid: message.invalid };
    case "Replaced":
      return { ...model, invalid: false, toolbarPopup: null, linkOpen: false };
    case "SetToolbarPopup":
      return {
        ...model,
        toolbarPopup: disabled
          ? null
          : message.open
            ? message.popup
            : model.toolbarPopup === message.popup
              ? null
              : model.toolbarPopup,
      };
    case "ToggleLink":
      return {
        ...model,
        linkOpen: !model.linkOpen,
        link: model.status.href ?? "",
        linkError: false,
      };
    case "EditLink":
      return { ...model, link: message.link };
    case "ApplyLink":
      if (disabled) return model;
      if (!Schema.is(RichTextLink)(model.link))
        return { ...model, linkError: true };
      return {
        ...model,
        linkOpen: false,
        request: {
          serial: (model.request?.serial ?? 0) + 1,
          action: EditorAction.Link({ href: model.link }),
        },
      };
    case "CloseLink":
      return { ...model, linkOpen: false };
    case "Action":
      if (disabled) return model;
      return {
        ...model,
        linkOpen:
          message.action._tag === "Format" && message.action.kind === "unlink"
            ? false
            : model.linkOpen,
        request: {
          serial: (model.request?.serial ?? 0) + 1,
          action: message.action,
        },
      };
  }
};

const update = (
  $: Component.Update<Model, Message, never, RichTextEditorSharedProps>,
  message: Message,
): Model => transition($.model, message, $.props.disabled);

export const richTextEditorBehaviours = {
  init: (): typeof richTextEditorOptions.model.Type => ({
    status: {
      ready: false,
      undo: false,
      redo: false,
      bold: false,
      italic: false,
      underline: false,
      block: "paragraph",
      href: null,
    },
    invalid: false,
    toolbarPopup: null,
    linkOpen: false,
    link: "",
    linkError: false,
    request: null,
  }),
  update,
};

export const richTextEditorHtmlUpdate = (
  $: Component.Update<Model, Message, Event, RichTextEditorSharedProps>,
  message: Message,
): Model | Component.Step<Model, Message, Event> =>
  message._tag === "Changed" && !$.props.disabled
    ? $.set($.model).emit(
        RichTextEditorEvents.Changed({ value: message.value }),
      )
    : transition($.model, message, $.props.disabled);

export const RichTextEditorModel = Component.define(modelOptions).make({
  ...richTextEditorBehaviours,
  view: () => View.text(""),
});
