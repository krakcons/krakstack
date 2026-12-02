import { Command, Component, UiSchema, View } from "@effect/ui";
import type { Html } from "@effect/ui/html";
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

export const supportBehavior: {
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
  ...supportBehavior,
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
