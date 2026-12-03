import { Command, Component, UiSchema, View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Effect, Redacted, Schema } from "effect";
import {
  addSupportAttachments,
  beginSupportSubmission,
  emptySupportForm,
  finishSupportSubmission,
  removeSupportAttachment,
} from "./form";
import {
  SupportFormFields,
  SupportFormState,
  SupportProps,
  type SupportRequest,
  SupportRequestSchema,
} from "./schema";

export type SupportFormMessages = NonNullable<SupportProps["messages"]>;
export type SupportFormMessageOverrides = Partial<
  Record<string, Partial<SupportFormMessages>>
>;

const defaultMessages = {
  en: {
    title: "Tell us how we can help",
    description:
      "Share any details that will help us answer your question or understand what went wrong.",
    placeholder: "I need help with…",
    replyEmail: "Reply email",
    replyEmailPlaceholder: "you@example.com",
    attach: "Attach screenshots",
    invalidAttachments:
      "Screenshots weren’t added. Choose up to 3 PNG, JPEG or WebP images, 5 MB each.",
    removeAttachment: "Remove screenshot",
    submit: "Send message",
    pending: "Sending…",
    success: "Message sent",
    successDescription: "We will get back to you as soon as possible.",
    close: "Close",
    invalid: "Check your message and reply email if requested.",
    invalidMessage: "Enter a message of 5,000 characters or fewer.",
    invalidReplyEmail: "Enter a valid reply email address.",
    failed: "Could not send your message. Try again.",
    includeErrorDetails: "Include error details",
    optional: "optional",
    directEmail: "Or email us directly at",
  },
  fr: {
    title: "Dites-nous comment nous pouvons vous aider",
    description:
      "Donnez-nous les détails qui nous aideront à répondre à votre question ou à comprendre le problème.",
    placeholder: "J’ai besoin d’aide pour…",
    replyEmail: "Adresse courriel pour la réponse",
    replyEmailPlaceholder: "vous@example.com",
    attach: "Joindre des captures d’écran",
    invalidAttachments:
      "Les captures d’écran n’ont pas été ajoutées. Choisissez jusqu’à 3 images PNG, JPEG ou WebP de 5 Mo chacune.",
    removeAttachment: "Retirer la capture d’écran",
    submit: "Envoyer le message",
    pending: "Envoi en cours…",
    success: "Message envoyé",
    successDescription: "Nous vous répondrons dès que possible.",
    close: "Fermer",
    invalid:
      "Vérifiez le message et, si elle est demandée, l’adresse courriel.",
    invalidMessage: "Saisissez un message d’au plus 5 000 caractères.",
    invalidReplyEmail: "Saisissez une adresse courriel de réponse valide.",
    failed: "Impossible d’envoyer votre message. Réessayez.",
    includeErrorDetails: "Inclure les détails de l’erreur",
    optional: "facultatif",
    directEmail: "Ou écrivez-nous directement à",
  },
} satisfies Record<"en" | "fr", SupportFormMessages>;

export const getSupportFormMessages = (
  locale = "en",
  messages?: SupportFormMessageOverrides,
): SupportFormMessages => {
  const language = locale.split("-")[0] ?? locale;
  return {
    ...(language === "fr" ? defaultMessages.fr : defaultMessages.en),
    ...messages?.[language],
    ...messages?.[locale],
  };
};

const SupportModel = Schema.Struct({
  open: Schema.Boolean,
  form: Schema.Redacted(SupportFormState, { disallowJsonEncode: true }),
}).annotate({ identifier: "SupportDialogModel" });
export type SupportModel = typeof SupportModel.Type;

const readForm = (model: SupportModel) => Redacted.value(model.form);
const initialForm = Redacted.make(emptySupportForm);
export const initialSupportModel = (open = false): SupportModel => ({
  open,
  form: initialForm,
});

export const SupportMessage = UiSchema.TaggedEnum({
  RequestedOpen: {},
  RequestedClose: {},
  AddedScreenshots: { files: Schema.Redacted(Schema.Array(Schema.File)) },
  RemovedScreenshot: { index: Schema.Int },
  SubmittedForm: { fields: Schema.Redacted(SupportFormFields) },
  SendFinished: { accepted: Schema.Boolean },
}).annotate({ identifier: "SupportDialogMessage" });

export class SendSupport extends Command.Service<SendSupport>()(
  "support/SendSupport",
  {
    args: {
      request: Schema.Redacted(SupportRequestSchema, {
        disallowJsonEncode: true,
      }),
    },
    success: SupportMessage,
  },
) {
  static layerFromSubmit = (
    submit: (request: SupportRequest) => void | Promise<void>,
  ) =>
    SendSupport.toLayer(({ request }) =>
      Effect.tryPromise(async () => submit(Redacted.value(request))).pipe(
        Effect.match({
          onSuccess: () => SupportMessage.SendFinished({ accepted: true }),
          onFailure: () => SupportMessage.SendFinished({ accepted: false }),
        }),
      ),
    );
}

export const supportOptions = {
  name: "AdapterSupportDialog",
  props: SupportProps,
  model: SupportModel,
  message: SupportMessage,
  restore: false,
} as const;
const SupportDefinition = Component.define(supportOptions);

type Message = typeof SupportMessage.Type;

export const supportBehaviours: {
  init: (
    context: Component.Init<SupportModel, Message, never, SupportProps>,
  ) => SupportModel;
  update: (
    context: Component.Update<SupportModel, Message, never, SupportProps>,
    message: Message,
  ) => SupportModel | Component.Step<SupportModel, Message, never, SendSupport>;
} = {
  init: SupportDefinition.init(({ props }) =>
    initialSupportModel(props.inline),
  ),
  update: SupportDefinition.update({
    RequestedOpen: ($) => ($.model.open ? $.model : $.evolve({ open: true })),
    RequestedClose: ($) =>
      readForm($.model).status === "pending"
        ? $.model
        : $.evolve({ open: false, form: initialForm }),
    AddedScreenshots: ($, { files }) =>
      !$.model.open
        ? $.model
        : $.evolve({
            form: Redacted.make(
              addSupportAttachments(readForm($.model), Redacted.value(files)),
            ),
          }),
    RemovedScreenshot: ($, { index }) =>
      !$.model.open
        ? $.model
        : $.evolve({
            form: Redacted.make(
              removeSupportAttachment(readForm($.model), index),
            ),
          }),
    SubmittedForm: ($, { fields }) => {
      if (!$.model.open) return $.model;
      const { message, replyEmail, includeErrorDetails } =
        Redacted.value(fields);
      const { request, state } = beginSupportSubmission(readForm($.model), {
        message,
        replyEmail,
        includeErrorDetails,
        askForReplyEmail: $.props.askForReplyEmail,
        errorDetails:
          $.props.errorDetails && Redacted.value($.props.errorDetails),
      });
      const next = $.evolve({ form: Redacted.make(state) });
      return request
        ? next.run(SendSupport.make({ request: Redacted.make(request) }))
        : next;
    },
    SendFinished: ($, { accepted }) =>
      $.evolve({
        form: Redacted.make(
          finishSupportSubmission(readForm($.model), accepted),
        ),
      }),
  }),
};

// The adapter mounts the model; React owns the actual view.
export const SupportDialogModel = SupportDefinition.make({
  ...supportBehaviours,
  view: () => View.text(""),
});

export type BoundSupportDialogModel = Component.Members<
  typeof supportOptions.name,
  SupportProps,
  SupportModel,
  typeof SupportMessage.Type,
  never,
  never,
  Html.Elements
>;
