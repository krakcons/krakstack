import { Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Dialog, Field } from "effect/ui/kit";
import { Button, buttonVariants } from "../effectcn/button";
import {
  DialogBackdrop,
  DialogCloseIcon,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "../effectcn/dialog";
import { FieldError, FieldLabel, FieldRoot } from "../effectcn/field";
import { Redacted, Result, Schema, Stream } from "effect";
import {
  initialSupportModel,
  supportBehavior,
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
import { supportClasses as styles } from "./classes";

const dialogCloseIcon = "m18 6-12 12M6 6l12 12";
const controlClass =
  "w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-2 text-sm outline-ring aria-invalid:border-destructive disabled:opacity-50";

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

const SupportHtml = Html.component(supportOptions);
const icon = SupportHtml.fragment(
  (h, path: string, className: string = styles.icon) =>
    h.svg
      .class(className)
      .attr("aria-hidden", "true")
      .attr("viewBox", "0 0 24 24")
      .attr("fill", "none")
      .attr("stroke", "currentColor")
      .attr("stroke-width", "2")
      .attr("stroke-linecap", "round")
      .attr("stroke-linejoin", "round")
      .children(h.path.attr("d", path)),
);
const checkIcon = "m20 6-11 11-5-5";
const imageIcon =
  "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM21 15l-4-4-9 10";
const paperclipIcon =
  "M13.234 20.252 21 12.3a5 5 0 0 0-7.071-7.071l-8.808 8.994a3 3 0 0 0 4.243 4.243l8.808-8.994a1 1 0 0 0-1.414-1.414l-8.808 8.994";

const supportForm = SupportHtml.fragment(
  (h, model: SupportModel, className?: string) => {
    const { messages, defaultReplyEmail, errorDetails, supportEmail } = h.props;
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
        .class(cn(styles.statusHeader, className))
        .attr("role", "status")
        .children(
          h.h2.class(styles.statusTitle).children(messages.success),
          messages.successDescription &&
            h.p.class(styles.description).children(messages.successDescription),
        );
    }
    return h.form
      .attr("novalidate", "")
      .class(cn(styles.form, className))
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
          .class(styles.fieldset)
          .attr("disabled", pending ? "" : undefined)
          .children(
            h.props.askForReplyEmail !== false &&
              Field(h, {
                key: "replyEmail",
                props: { invalid: Boolean(emailError), disabled: pending },
                view: (field) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children(
                      messages.replyEmail,
                      h.props.askForReplyEmail !== true &&
                        messages.optional &&
                        h.span
                          .class(styles.optional)
                          .children(` (${messages.optional})`),
                    ),
                    field.control(
                      h.input
                        .class(controlClass)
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
                      .class(controlClass)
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
              h.ul.class(styles.attachments).children(
                attachments.map((file, index) =>
                  h.li
                    .key(String(index))
                    .class(styles.attachment)
                    .children(
                      h.span
                        .class(styles.attachmentMedia)
                        .children(icon(h, imageIcon, styles.image)),
                      h.span
                        .class(styles.filename)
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
                        .children(icon(h, dialogCloseIcon)),
                    ),
                ),
              ),
            invalidAttachments &&
              h.p
                .class(styles.alert)
                .attr("role", "alert")
                .children(messages.invalidAttachments),
            showDetails &&
              h.label
                .class(styles.details)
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
            .class(styles.alert)
            .attr("role", "alert")
            .children(messages[status]),
        h.div.class(styles.actions).children(
          h.label
            .class(
              buttonVariants({
                variant: "outline",
                size: "sm",
                class: cn(
                  styles.attach,
                  "focus-within:outline-2 has-disabled:opacity-50",
                ),
              }),
            )
            .children(
              icon(h, paperclipIcon),
              messages.attach,
              h.input
                .class(styles.file)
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
          h.p.class(styles.description).children(
            messages.directEmail,
            " ",
            h.a
              .class(styles.link)
              .attr(
                "href",
                `mailto:${encodeURIComponent(directEmail.value).replace(/%40/g, "@")}`,
              )
              .children(directEmail.value),
          ),
      );
  },
);

const inlineBehavior = {
  ...supportBehavior,
  init: SupportHtml.init(() => initialSupportModel(true)),
};

export const SupportFormHtml = SupportHtml.make({
  ...inlineBehavior,
  view: (h, model) => supportForm(h, model, h.props.className),
});

export const SupportPageHtml = SupportHtml.make({
  ...inlineBehavior,
  view: (h, model) => {
    const { title, description } = h.props.messages;
    const titleId = h.id("support-title");
    return h.section
      .class(cn(styles.page, h.props.className))
      .attr("aria-labelledby", titleId)
      .children(
        h.header
          .class(styles.pageHeader)
          .children(
            h.h1.class(styles.pageTitle).attr("id", titleId).children(title),
            description &&
              h.p.class(styles.pageDescription).children(description),
          ),
        supportForm(h, model),
      );
  },
});

export const SupportDialog = SupportHtml.make({
  ...supportBehavior,
  view: (h, model) => {
    const { messages } = h.props;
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
                        .class("flex items-center gap-2")
                        .children(
                          success ? messages.success : messages.title,
                          success && icon(h, checkIcon, styles.check),
                        ),
                      description &&
                        DialogDescription(h, dialog).children(description),
                    ),
                  DialogCloseIcon(h, dialog, {
                    label: messages.close,
                    disabled: status === "pending",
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
