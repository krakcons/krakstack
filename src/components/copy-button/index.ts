import { Effect, Redacted, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";

import {
  ClipboardFailureCause,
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
  Finished: {
    success: Schema.Boolean,
    cause: Schema.optionalKey(ClipboardFailureCause),
  },
  Reset: {},
}).annotate({ identifier: "CopyButtonMessage" });

export const CopyButtonEvent = UiSchema.TaggedEnum({
  Copied: {},
  CopyFailed: { cause: Schema.optionalKey(ClipboardFailureCause) },
}).annotate({ identifier: "CopyButtonEvent" });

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
      Effect.tryPromise({
        try: () => write(Redacted.value(value)),
        catch: Redacted.make,
      }).pipe(
        Effect.match({
          onSuccess: () => CopyButtonMessage.Finished({ success: true }),
          onFailure: (cause) =>
            CopyButtonMessage.Finished({ success: false, cause }),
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
  events: CopyButtonEvent,
  restore: false,
} as const;

const Definition = Component.define(copyButtonOptions);
type Model = typeof copyButtonOptions.model.Type;
type Props = typeof copyButtonOptions.props.Type;
type Message = typeof CopyButtonMessage.Type;
type Event = typeof CopyButtonEvent.Type;

const update: (
  context: Component.Update<Model, Message, Event, Props>,
  message: Message,
) => Model | Component.Step<Model, Message, Event, WriteClipboard> =
  Definition.update({
    Pressed: ($) =>
      $.props.disabled
        ? $.model
        : $.run(WriteClipboard.make({ value: $.props.value })),
    Finished: ($, { success, cause }) =>
      $.evolve({ status: success ? "copied" : "failed" })
        .run(ResetClipboardFeedback.make({ delay: $.props.resetDelay ?? 1500 }))
        .emit(
          success
            ? CopyButtonEvent.Copied()
            : CopyButtonEvent.CopyFailed(cause === undefined ? {} : { cause }),
        ),
    Reset: ($) => $.evolve({ status: "idle" }),
  });

export const copyButtonBehaviours = {
  init: (): Model => ({ status: "idle" }),
  update,
};

export const copyButtonStatus = (
  status: Model["status"],
  copy: CopyButtonMessages,
  description?: string,
) => {
  if (status === "idle") return "";
  const text = status === "copied" ? copy.copied : copy.copyFailed;
  return description ? `${text}: ${description}` : text;
};
