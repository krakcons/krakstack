import { Effect, Schema } from "effect";
import { Command, Component, UiSchema, View } from "effect/ui";
import { DangerConfirmationSharedProps } from "./schema";

export type DangerConfirmationMessages = {
  confirm: string;
  cancel: string;
  typeToConfirm: string;
  pending: string;
  error: string;
};

const labels = {
  en: {
    confirm: "Confirm deletion",
    cancel: "Cancel",
    typeToConfirm: "Type the following text to confirm",
    pending: "Deleting…",
    error:
      "Could not complete the action. Check its status before trying again.",
  },
  fr: {
    confirm: "Confirmer la suppression",
    cancel: "Annuler",
    typeToConfirm: "Saisissez le texte suivant pour confirmer",
    pending: "Suppression…",
    error:
      "Impossible de terminer l’action. Vérifiez son état avant de réessayer.",
  },
} satisfies Record<string, DangerConfirmationMessages>;

export const getDangerConfirmationMessages = (
  locale = "en",
  messages?: DangerConfirmationSharedProps["messages"],
): DangerConfirmationMessages => ({
  ...(locale.startsWith("fr") ? labels.fr : labels.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const matchesConfirmation = (
  confirmation: string | undefined,
  text: string,
) => confirmation === undefined || text === confirmation;

export const DangerConfirmationMessage = UiSchema.TaggedEnum({
  Opened: {},
  Dismissed: {},
  Edited: { text: Schema.String },
  Confirmed: {},
  Finished: { success: Schema.Boolean },
}).annotate({ identifier: "DangerConfirmationMessage" });

export class RunConfirmation extends Command.Service<RunConfirmation>()(
  "danger-confirmation/RunConfirmation",
  { args: {}, success: DangerConfirmationMessage },
) {
  static layerFromConfirm = (confirm: () => Promise<void>) =>
    RunConfirmation.toLayer(() =>
      Effect.tryPromise(async () => confirm()).pipe(
        Effect.match({
          onSuccess: () =>
            DangerConfirmationMessage.Finished({ success: true }),
          onFailure: () =>
            DangerConfirmationMessage.Finished({ success: false }),
        }),
      ),
    );
}

export const dangerConfirmationOptions = {
  name: "DangerConfirmation",
  props: Schema.Struct({
    ...DangerConfirmationSharedProps.fields,
    initiallyOpen: Schema.optionalKey(Schema.Boolean),
  }).annotate({ identifier: "DangerConfirmationModelProps" }),
  model: Schema.Struct({
    open: Schema.Boolean,
    text: Schema.String,
    status: Schema.Literals(["idle", "pending", "failed", "succeeded"]),
  }).annotate({ identifier: "DangerConfirmationModel" }),
  message: DangerConfirmationMessage,
  restore: false,
} as const;

const initial = { open: false, text: "", status: "idle" } as const;
const Definition = Component.define(dangerConfirmationOptions);

type Model = typeof dangerConfirmationOptions.model.Type;
type Message = typeof DangerConfirmationMessage.Type;
type Props = typeof dangerConfirmationOptions.props.Type;

const updateDangerConfirmation: (
  context: Component.Update<Model, Message, never, Props>,
  message: Message,
) => Model | Component.Step<Model, Message, never, RunConfirmation> =
  Definition.update({
    Opened: ($) =>
      $.model.open ? $.model : $.evolve({ ...initial, open: true }),
    Dismissed: ($) => ($.model.status === "pending" ? $.model : initial),
    Edited: ($, { text }) =>
      $.model.open && $.model.status !== "pending"
        ? $.evolve({ text })
        : $.model,
    Confirmed: ($) =>
      $.model.open &&
      $.model.status !== "pending" &&
      matchesConfirmation($.props.confirmation, $.model.text)
        ? $.evolve({ status: "pending" }).run(RunConfirmation.make({}))
        : $.model,
    Finished: ($, { success }) =>
      $.model.status !== "pending"
        ? $.model
        : success
          ? $.evolve({ ...initial, status: "succeeded" })
          : $.evolve({ status: "failed" }),
  });

export const dangerConfirmationBehaviours = {
  init: ({ props }: Component.Init<Model, Message, never, Props>): Model => ({
    ...initial,
    open: props.initiallyOpen ?? false,
  }),
  update: updateDangerConfirmation,
};

export const DangerConfirmationModel = Definition.make({
  ...dangerConfirmationBehaviours,
  view: () => View.text(""),
});
