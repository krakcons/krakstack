import { Schema } from "effect";
import { Component, UiSchema, View } from "effect/ui";
import {
  RichTextDocument,
  type RichTextVariable,
} from "@/lib/rich-text/schema";
import { EmailExport } from "@/lib/email-composer/schema";
import {
  EmailComposerPropsSchema,
  type EmailComposerSharedProps,
} from "./schema";
import { defaultMessages } from "./labels";
import { RichTextEditorEvents } from "@/components/rich-text-editor";

export const emailComposerMessages = (
  locale: string,
  messages?: EmailComposerSharedProps["previewMessages"],
) => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...messages,
});

export const resolveVariableSample = (
  variables: readonly RichTextVariable[],
  key: string,
) => variables.find((variable) => variable.key === key)?.sample ?? `{{${key}}}`;

export const EmailComposerMessage = UiSchema.TaggedEnum({
  Changed: { value: RichTextDocument },
  Exported: { email: EmailExport },
  Failed: {},
}).annotate({ identifier: "EmailComposerMessage" });

export const emailComposerOptions = {
  name: "EmailComposer",
  props: EmailComposerPropsSchema,
  model: Schema.Struct({
    email: Schema.NullOr(EmailExport),
    previewError: Schema.Boolean,
  }).annotate({ identifier: "EmailComposerModel" }),
  message: EmailComposerMessage,
  restore: false,
} as const;

type Model = typeof emailComposerOptions.model.Type;
type Message = typeof EmailComposerMessage.Type;
type Event = typeof RichTextEditorEvents.Type;

const transition = (model: Model, message: Message): Model => {
  switch (message._tag) {
    case "Changed":
      return model;
    case "Exported":
      return { email: message.email, previewError: false };
    case "Failed":
      return { email: null, previewError: true };
  }
};

const update = (
  $: Component.Update<Model, Message, never, EmailComposerSharedProps>,
  message: Message,
): Model => transition($.model, message);

export const emailComposerBehaviours = {
  init: (): typeof emailComposerOptions.model.Type => ({
    email: null,
    previewError: false,
  }),
  update,
};

export const EmailComposerModel = Component.define(emailComposerOptions).make({
  ...emailComposerBehaviours,
  view: () => View.text(""),
});

export const emailComposerHtmlOptions = {
  ...emailComposerOptions,
  events: RichTextEditorEvents,
} as const;

export const emailComposerHtmlUpdate = (
  $: Component.Update<Model, Message, Event, EmailComposerSharedProps>,
  message: Message,
): Model | Component.Step<Model, Message, Event> =>
  message._tag === "Changed"
    ? $.set($.model).emit(
        RichTextEditorEvents.Changed({ value: message.value }),
      )
    : transition($.model, message);
