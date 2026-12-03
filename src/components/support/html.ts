import { Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Dialog, Field } from "effect/ui/kit";
import { Button, buttonVariants } from "@/components/effectcn/button";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  DialogBackdrop,
  DialogCloseIcon,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { FieldError, FieldLabel, FieldRoot } from "@/components/effectcn/field";
import { inputVariants } from "@/components/effectcn/input";
import { Redacted, Result, Schema, Stream } from "effect";
import {
  getSupportFormMessages,
  initialSupportModel,
  supportBehaviours,
  SupportMessage,
  type SupportModel,
  supportOptions,
} from "./index";
import {
  screenshotAccept,
  supportMessageLimit,
  supportReplyEmailLimit,
  SupportReplyEmail,
} from "./schema";
import { cn } from "@/lib/utils";
import { Check, Image, Paperclip, X } from "@/lib/lucide-effect";
import { resolveSupportClasses } from "./classes";

export { getSupportFormMessages, SendSupport } from "./index";

export const ObserveScreenshotPaste = Mount.makeStream(
  "ObserveScreenshotPaste",
  {},
  (textarea: HTMLTextAreaElement) =>
    Stream.fromEventListener<ClipboardEvent>(textarea, "paste").pipe(
      Stream.filterMap((event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter(
          ({ type }) => type.startsWith("image/"),
        );
        if (files.length === 0) return Result.failVoid;
        event.preventDefault();
        return Result.succeed(
          SupportMessage.AddedScreenshots({ files: Redacted.make(files) }),
        );
      }),
    ),
);

const SupportHtml = Html.component({
  ...supportOptions,
  reads: { localeConfig: krakstackLocaleRead },
});

const supportForm = SupportHtml.fragment(
  (h, model: SupportModel, className?: string) => {
    const classes = resolveSupportClasses(h.props.classes);
    const { defaultReplyEmail, errorDetails, supportEmail } = h.props;
    const messages =
      h.props.messages ??
      getSupportFormMessages(h.props.locale ?? h.reads.localeConfig?.locale);
    const { status, attachments, invalidAttachments, invalidFields } =
      Redacted.value(model.form);
    const messageError = invalidFields?.includes("message")
      ? (messages.invalidMessage ?? messages.invalid)
      : undefined;
    const emailError = invalidFields?.includes("replyEmail")
      ? (messages.invalidReplyEmail ?? messages.invalid)
      : undefined;
    const showDetails = Boolean(
      errorDetails && Redacted.value(errorDetails).trim(),
    );
    const pending = status === "pending";
    const pickerId = h.id("support-files");
    const directEmail =
      Schema.decodeUnknownOption(SupportReplyEmail)(supportEmail);
    if (status === "success") {
      return h.div
        .class(cn(classes.statusHeader, className))
        .attr("role", "status")
        .children(
          h.h2
            .class(classes.statusTitle)
            .children(messages.success, " ", Check(h, { size: 16 })),
          messages.successDescription &&
            h.p
              .class(classes.description)
              .children(messages.successDescription),
        );
    }
    return h.form
      .attr("novalidate", "")
      .class(cn(classes.form, className))
      .attr("aria-busy", pending ? "true" : "false")
      .on("submit", ({ fields }) =>
        SupportMessage.SubmittedForm({
          fields: Redacted.make({
            message: fields.message ?? "",
            replyEmail: fields.replyEmail,
            includeErrorDetails: fields.includeErrorDetails !== undefined,
          }),
        }),
      )
      .children(
        h.fieldset
          .class(classes.fieldset)
          .attr("disabled", pending ? "" : undefined)
          .children(
            h.props.askForReplyEmail !== false &&
              Field(h, {
                key: "replyEmail",
                props: { invalid: Boolean(emailError), disabled: pending },
                view: (field) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field, {
                      class: classes.closeAction,
                    }).children(
                      messages.replyEmail,
                      h.props.askForReplyEmail !== true &&
                        messages.optional &&
                        h.span
                          .class(classes.optional)
                          .children(` (${messages.optional})`),
                    ),
                    field.control(
                      h.input
                        .class(inputVariants())
                        .attr("name", "replyEmail")
                        .attr("type", "email")
                        .attr("autocomplete", "email")
                        .attr("placeholder", messages.replyEmailPlaceholder)
                        .attr(
                          "value",
                          defaultReplyEmail
                            ? Redacted.value(defaultReplyEmail)
                            : "",
                        )
                        .attr("maxlength", String(supportReplyEmailLimit))
                        .attr(
                          "required",
                          h.props.askForReplyEmail === true ? "" : undefined,
                        ),
                    ),
                    emailError && FieldError(h, field)?.children(emailError),
                  ),
              }),
            Field(h, {
              key: "message",
              props: { invalid: Boolean(messageError), disabled: pending },
              view: (field) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field, { class: "sr-only" }).children(
                    messages.title,
                  ),
                  field.control(
                    h.textarea
                      .class(
                        inputVariants({
                          class: "h-auto min-h-16 py-2 disabled:opacity-50",
                        }),
                      )
                      .attr("name", "message")
                      .attr("placeholder", messages.placeholder)
                      .attr("rows", "8")
                      .attr("maxlength", String(supportMessageLimit))
                      .attr("required", "")
                      .onMount(ObserveScreenshotPaste()),
                  ),
                  messageError && FieldError(h, field)?.children(messageError),
                ),
            }),
            attachments.length > 0 &&
              h.ul.class(classes.attachments).children(
                attachments.map((file, index) =>
                  h.li
                    .key(String(index))
                    .class(classes.attachment)
                    .children(
                      h.span
                        .class(classes.attachmentMedia)
                        .children(Image(h, { size: 14 })),
                      h.span
                        .class(classes.filename)
                        .attr("title", file.name)
                        .children(file.name),
                      Button(h, {
                        variant: "ghost",
                        size: "icon-sm",
                        class: "size-6",
                        onPress: SupportMessage.RemovedScreenshot({
                          index,
                        }),
                      })
                        .attr(
                          "aria-label",
                          `${messages.removeAttachment}: ${file.name}`,
                        )
                        .children(X(h, { size: 16 })),
                    ),
                ),
              ),
            invalidAttachments &&
              h.p
                .class(classes.alert)
                .attr("role", "alert")
                .children(messages.invalidAttachments),
            showDetails &&
              h.label
                .class(classes.details)
                .children(
                  h.input
                    .attr("type", "checkbox")
                    .attr("checked", "")
                    .attr("name", "includeErrorDetails"),
                  messages.includeErrorDetails,
                ),
          ),
        (status === "failed" ||
          (status === "invalid" && !messageError && !emailError)) &&
          h.p
            .class(classes.alert)
            .attr("role", "alert")
            .children(messages[status]),
        h.div.class(classes.actions).children(
          h.label
            .class(
              buttonVariants({
                variant: "outline",
                size: "sm",
                class: cn(
                  classes.attach,
                  "focus-within:outline-2 has-disabled:opacity-50",
                ),
              }),
            )
            .children(
              Paperclip(h, { size: 16 }),
              messages.attach,
              h.input
                .class(classes.file)
                .attr("id", pickerId)
                .attr("aria-label", messages.attach)
                .attr("type", "file")
                .attr("accept", screenshotAccept)
                .attr("multiple", "")
                .disabled(pending)
                .value("")
                .on("change", ({ files }) =>
                  SupportMessage.AddedScreenshots({
                    files: Redacted.make(files),
                  }),
                ),
            ),
          Button(h, {
            size: "sm",
            props: { type: "submit", disabled: pending },
          }).children(pending ? messages.pending : messages.submit),
        ),
        directEmail._tag === "Some" &&
          h.p.class(classes.description).children(
            messages.directEmail,
            " ",
            h.a
              .class(classes.link)
              .attr(
                "href",
                `mailto:${encodeURIComponent(directEmail.value).replace(/%40/g, "@")}`,
              )
              .children(directEmail.value),
          ),
      );
  },
);

const inlineBehaviours = {
  ...supportBehaviours,
  init: SupportHtml.init(() => initialSupportModel(true)),
};

export const SupportForm = SupportHtml.make({
  ...inlineBehaviours,
  view: (h, model) => supportForm(h, model, h.props.className),
});

export const SupportPage = SupportHtml.make({
  ...inlineBehaviours,
  view: (h, model) => {
    const { title, description } =
      h.props.messages ??
      getSupportFormMessages(h.props.locale ?? h.reads.localeConfig?.locale);
    const classes = resolveSupportClasses(h.props.classes);
    const titleId = h.id("support-title");
    return h.section
      .class(cn(classes.page, h.props.className))
      .attr("aria-labelledby", titleId)
      .children(
        h.header
          .class(classes.pageHeader)
          .children(
            h.h1.class(classes.pageTitle).attr("id", titleId).children(title),
            description &&
              h.p.class(classes.pageDescription).children(description),
          ),
        supportForm(h, model),
      );
  },
});

export const SupportDialog = SupportHtml.make({
  ...supportBehaviours,
  view: (h, model) => {
    const classes = resolveSupportClasses(h.props.classes);
    const messages =
      h.props.messages ??
      getSupportFormMessages(h.props.locale ?? h.reads.localeConfig?.locale);
    const { status } = Redacted.value(model.form);
    const success = status === "success";
    return Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => SupportMessage.RequestedOpen(),
        RequestedClose: () =>
          status === "pending" ? undefined : SupportMessage.RequestedClose(),
        Settled: () => undefined,
      },
      view: (dialog) => {
        const description = success
          ? messages.successDescription
          : messages.description;
        return h.div(
          dialog
            .trigger(h.button.class(buttonVariants({ variant: "outline" })))
            .children(messages.title),
          dialog.portal(h.div.class("relative z-50"))?.children(
            DialogBackdrop(h, dialog),
            DialogViewport(h, dialog).children(
              DialogPopup(h, dialog, { class: h.props.className })
                .class("overflow-auto")
                .children(
                  DialogHeader(h)
                    .attr("role", success ? "status" : undefined)
                    .children(
                      DialogTitle(h, dialog)
                        .class(classes.dialogTitle)
                        .children(
                          success ? messages.success : messages.title,
                          success && Check(h, { size: 16 }),
                        ),
                      description &&
                        DialogDescription(h, dialog).children(description),
                    ),
                  DialogCloseIcon(h, dialog, {
                    label: messages.close,
                    disabled: status === "pending",
                    icon: X(h, { size: 16 }),
                  }),
                  !success && supportForm(h, model),
                ),
            ),
          ),
        );
      },
    });
  },
});
