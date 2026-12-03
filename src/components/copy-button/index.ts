import { Effect, Redacted, Schema } from "effect";
import { Command, Component, UiSchema, View } from "effect/ui";

import {
  CopyButtonModelProps,
  type CopyButtonMessages,
  type CopyButtonMessageTranslations,
} from "./schema";

export {
  CopyButtonTranslations,
  copyButtonSharedProps,
  copyButtonVariants,
} from "./schema";
export type {
  CopyButtonMessages,
  CopyButtonMessageTranslations,
  CopyButtonSharedProps,
} from "./schema";

const labels = {
  en: { copy: "Copy", copied: "Copied", copyFailed: "Copy failed" },
  fr: { copy: "Copier", copied: "Copié", copyFailed: "Échec de la copie" },
};

export const copyButtonMessages = (
  locale = "en",
  translations?: CopyButtonMessageTranslations,
): CopyButtonMessages => ({
  ...(locale.startsWith("fr") ? labels.fr : labels.en),
  ...translations?.[locale.split("-")[0] ?? locale],
  ...translations?.[locale],
});

export const copyButtonLabel = (copy: string, description?: string) =>
  description ? `${copy} ${description}` : copy;

export const CopyButtonMessage = UiSchema.TaggedEnum({
  Pressed: {},
  Finished: { success: Schema.Boolean },
  Reset: {},
}).annotate({ identifier: "CopyButtonMessage" });

export class WriteClipboard extends Command.Service<WriteClipboard>()(
  "copy-button/WriteClipboard",
  {
    args: {
      value: Schema.Redacted(Schema.String, { disallowJsonEncode: true }),
    },
    success: CopyButtonMessage,
  },
) {
  static layerFromWrite = (write: (value: string) => Promise<void>) =>
    WriteClipboard.toLayer(({ value }) =>
      Effect.tryPromise(() => write(Redacted.value(value))).pipe(
        Effect.match({
          onSuccess: () => CopyButtonMessage.Finished({ success: true }),
          onFailure: () => CopyButtonMessage.Finished({ success: false }),
        }),
      ),
    );

  static browser = WriteClipboard.layerFromWrite((value) =>
    navigator.clipboard.writeText(value),
  );
}

export const ResetClipboardFeedback = Command.make(
  "copy-button/ResetFeedback",
  { args: { delay: Schema.Number }, mode: "switch" },
  ({ delay }) =>
    Effect.sleep(Math.max(0, delay)).pipe(Effect.as(CopyButtonMessage.Reset())),
);

export const copyButtonOptions = {
  name: "CopyButton",
  props: CopyButtonModelProps,
  model: Schema.Struct({
    status: Schema.Literals(["idle", "copied", "failed"]),
  }).annotate({ identifier: "CopyButtonModel" }),
  message: CopyButtonMessage,
  restore: false,
} as const;

const Definition = Component.define(copyButtonOptions);
type Model = typeof copyButtonOptions.model.Type;
type Props = typeof copyButtonOptions.props.Type;
type Message = typeof CopyButtonMessage.Type;

const update: (
  context: Component.Update<Model, Message, never, Props>,
  message: Message,
) => Model | Component.Step<Model, Message, never, WriteClipboard> =
  Definition.update({
    Pressed: ($) =>
      $.props.disabled
        ? $.model
        : $.run(WriteClipboard.make({ value: $.props.value })),
    Finished: ($, { success }) =>
      $.evolve({ status: success ? "copied" : "failed" }).run(
        ResetClipboardFeedback.make({ delay: $.props.resetDelay ?? 1500 }),
      ),
    Reset: ($) => $.evolve({ status: "idle" }),
  });

export const copyButtonBehaviours = {
  init: (): Model => ({ status: "idle" }),
  update,
};

export const CopyButtonModel = Definition.make({
  ...copyButtonBehaviours,
  view: () => View.text(""),
});

export const copyButtonStatus = (
  status: Model["status"],
  copy: CopyButtonMessages,
  description?: string,
) => {
  if (status === "idle") return "";
  const text = status === "copied" ? copy.copied : copy.copyFailed;
  return description ? `${text}: ${description}` : text;
};
