import { Effect, Schema } from "effect";
import { Command, Component, UiSchema, View } from "effect/ui";

const labels = {
  en: {
    pending: "Working…",
    success: "Completed",
    retry: "Try again",
    error: "The action failed. Please try again.",
  },
  fr: {
    pending: "En cours…",
    success: "Terminé",
    retry: "Réessayer",
    error: "L’action a échoué. Veuillez réessayer.",
  },
};

export type AsyncActionButtonMessages = typeof labels.en;
export type AsyncActionButtonTranslations = Partial<
  Record<string, Partial<AsyncActionButtonMessages>>
>;

export const getAsyncActionButtonMessages = (
  locale = "en",
  messages?: AsyncActionButtonTranslations,
): AsyncActionButtonMessages => ({
  ...(locale.startsWith("fr") ? labels.fr : labels.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const AsyncActionButtonMessage = UiSchema.TaggedEnum({
  Activated: {},
  Finished: { success: Schema.Boolean },
}).annotate({ identifier: "AsyncActionButtonMessage" });

export class RunAsyncAction extends Command.Service<RunAsyncAction>()(
  "async-action-button/RunAsyncAction",
  { args: {}, success: AsyncActionButtonMessage },
) {
  static layerFromEffect = (run: () => Effect.Effect<void, unknown>) =>
    RunAsyncAction.toLayer(() =>
      Effect.suspend(run).pipe(
        Effect.match({
          onSuccess: () => AsyncActionButtonMessage.Finished({ success: true }),
          onFailure: () =>
            AsyncActionButtonMessage.Finished({ success: false }),
        }),
      ),
    );

  static layerFromAction = (run: () => Promise<void>) =>
    RunAsyncAction.layerFromEffect(() => Effect.tryPromise(() => run()));
}

export const asyncActionButtonOptions = {
  name: "AsyncActionButton",
  props: Schema.Struct({
    disabled: Schema.optionalKey(Schema.Boolean),
  }).annotate({ identifier: "AsyncActionButtonModelProps" }),
  model: Schema.Struct({
    status: Schema.Literals(["idle", "pending", "success", "error"]),
  }).annotate({ identifier: "AsyncActionButtonModel" }),
  message: AsyncActionButtonMessage,
  restore: false,
} as const;

const Definition = Component.define(asyncActionButtonOptions);
type Model = typeof asyncActionButtonOptions.model.Type;
type Message = typeof AsyncActionButtonMessage.Type;
type Props = typeof asyncActionButtonOptions.props.Type;

const update: (
  context: Component.Update<Model, Message, never, Props>,
  message: Message,
) => Model | Component.Step<Model, Message, never, RunAsyncAction> =
  Definition.update({
    Activated: ($) =>
      $.props.disabled || $.model.status === "pending"
        ? $.model
        : $.evolve({ status: "pending" }).run(RunAsyncAction.make({})),
    Finished: ($, { success }) =>
      $.model.status === "pending"
        ? $.evolve({ status: success ? "success" : "error" })
        : $.model,
  });

export const asyncActionButtonBehaviours = {
  init: (): Model => ({ status: "idle" }),
  update,
};

export const AsyncActionButtonModel = Definition.make({
  ...asyncActionButtonBehaviours,
  view: () => View.text(""),
});

export const getAsyncActionButtonFeedback = (
  status: Model["status"],
  copy: AsyncActionButtonMessages,
) => ({
  label:
    status === "idle"
      ? undefined
      : status === "error"
        ? copy.retry
        : copy[status],
  announcement: status === "idle" ? "" : copy[status],
});
