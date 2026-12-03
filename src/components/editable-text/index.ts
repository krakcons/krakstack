import { Effect, Redacted, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import {
  EditableTextPropsSchema,
  type EditableTextSharedProps,
} from "./schema";

export const defaultMessages = {
  en: {
    edit: "Edit",
    save: "Save",
    cancel: "Cancel",
    empty: "Not set",
    pending: "Saving…",
    error: "Could not save. Check the value and try again.",
  },
  fr: {
    edit: "Modifier",
    save: "Enregistrer",
    cancel: "Annuler",
    empty: "Non défini",
    pending: "Enregistrement…",
    error: "Impossible d’enregistrer. Vérifiez la valeur et réessayez.",
  },
};

export const editableTextMessages = (
  locale = "en",
  messages?: EditableTextSharedProps["messages"],
) => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});
const Draft = Schema.Redacted(Schema.String);
export const EditableTextMessage = UiSchema.TaggedEnum({
  Opened: {},
  Edited: { draft: Draft },
  Cancelled: {},
  Saved: {},
  Finished: { value: Draft, success: Schema.Boolean },
  Focused: {},
}).annotate({ identifier: "EditableTextMessage" });
export const EditableTextEvents = UiSchema.TaggedEnum({
  Saved: { value: Draft },
}).annotate({ identifier: "EditableTextEvents" });

export class SaveEditableText extends Command.Service<SaveEditableText>()(
  "editable-text/SaveEditableText",
  { args: { value: Draft }, success: EditableTextMessage },
) {
  static layerFromEffect = (
    save: (value: string) => Effect.Effect<void, unknown>,
  ) =>
    SaveEditableText.toLayer(({ value }) =>
      Effect.suspend(() => save(Redacted.value(value))).pipe(
        Effect.match({
          onSuccess: () =>
            EditableTextMessage.Finished({ value, success: true }),
          onFailure: () =>
            EditableTextMessage.Finished({ value, success: false }),
        }),
      ),
    );
}

export const editableTextOptions = {
  name: "EditableText",
  props: EditableTextPropsSchema,
  model: Schema.Struct({
    status: Schema.Literals(["idle", "editing", "pending", "error"]),
    draft: Draft,
  }).annotate({ identifier: "EditableTextModel" }),
  message: EditableTextMessage,
  restore: false,
} as const;

type Model = typeof editableTextOptions.model.Type;
const init = (): Model => ({ status: "idle", draft: Redacted.make("") });
export const canSaveEditableText = (
  model: Model,
  props: EditableTextSharedProps,
) =>
  !props.disabled &&
  model.status !== "idle" &&
  model.status !== "pending" &&
  Redacted.value(model.draft) !== props.value;

export const editableTextTransition = (
  model: Model,
  props: EditableTextSharedProps,
  message: typeof EditableTextMessage.Type,
): Model => {
  switch (message._tag) {
    case "Opened":
      return props.disabled || model.status !== "idle"
        ? model
        : { status: "editing", draft: Redacted.make(props.value) };
    case "Edited":
      return props.disabled ||
        model.status === "pending" ||
        model.status === "idle"
        ? model
        : { ...model, draft: message.draft };
    case "Cancelled":
      return model.status === "pending" || model.status === "idle"
        ? model
        : init();
    case "Saved":
      return canSaveEditableText(model, props)
        ? { ...model, status: "pending" }
        : model;
    case "Finished":
      return model.status !== "pending"
        ? model
        : message.success
          ? init()
          : { ...model, status: "error" };
    case "Focused":
      return model;
  }
};
export const saveEditableDraft = (model: Model) =>
  SaveEditableText.make({
    value: model.draft,
  });
const transition = (
  $: { model: Model; props: EditableTextSharedProps },
  message: typeof EditableTextMessage.Type,
) => editableTextTransition($.model, $.props, message);
const update: (
  context: Component.Update<
    typeof editableTextOptions.model.Type,
    typeof EditableTextMessage.Type,
    never,
    typeof editableTextOptions.props.Type
  >,
  message: typeof EditableTextMessage.Type,
) =>
  | typeof editableTextOptions.model.Type
  | Component.Step<
      typeof editableTextOptions.model.Type,
      typeof EditableTextMessage.Type,
      never,
      SaveEditableText
    > = Component.define(editableTextOptions).update({
  Opened: transition,
  Edited: transition,
  Cancelled: transition,
  Saved: ($, message) => {
    const next = transition($, message);
    return next === $.model ? next : $.set(next).run(saveEditableDraft(next));
  },
  Finished: transition,
  Focused: transition,
});

export const editableTextBehaviours = {
  init,
  update,
};
