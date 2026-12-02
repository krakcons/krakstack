import { Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Dialog } from "../dialog/html";
import { dialogCloseIcon } from "../dialog/index";
import { Button } from "../button/html";
import { Field } from "../field/html";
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
import "./styles.css";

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
  (h, path: string, className: string = "krak-support-icon") =>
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
        .class("krak-dialog-header", className)
        .attr("role", "status")
        .children(
          h.h2.class("krak-dialog-title").children(messages.success),
          messages.successDescription &&
            h.p
              .class("krak-dialog-description")
              .children(messages.successDescription),
        );
    }
    return h.form
      .attr("novalidate", "")
      .class("krak-support-form", className)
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
          .class("krak-support-fieldset")
          .attr("disabled", pending ? "" : undefined)
          .children(
            h.props.askForReplyEmail !== false &&
              Field(h, {
                key: "replyEmail",
                error: emailError,
                label: h.span(
                  messages.replyEmail,
                  h.props.askForReplyEmail !== true &&
                    messages.optional &&
                    h.span
                      .class("krak-support-optional")
                      .children(` (${messages.optional})`),
                ),
                control: h.input
                  .attr("name", "replyEmail")
                  .attr("type", "email")
                  .attr("autocomplete", "email")
                  .attr("placeholder", messages.replyEmailPlaceholder)
                  .attr(
                    "value",
                    defaultReplyEmail ? Redacted.value(defaultReplyEmail) : "",
                  )
                  .attr("maxlength", String(supportReplyEmailLimit))
                  .attr(
                    "required",
                    h.props.askForReplyEmail === true ? "" : undefined,
                  ),
              }),
            Field(h, {
              key: "message",
              label: messages.title,
              hideLabel: true,
              error: messageError,
              control: h.textarea
                .attr("name", "message")
                .attr("placeholder", messages.placeholder)
                .attr("rows", "8")
                .attr("maxlength", String(supportMessageLimit))
                .attr("required", "")
                .onMount(ObserveScreenshotPaste()),
            }),
            attachments.length > 0 &&
              h.ul.class("krak-support-attachments").children(
                attachments.map((file, index) =>
                  h.li
                    .key(String(index))
                    .class("krak-support-attachment")
                    .children(
                      h.span
                        .class("krak-support-attachment-media")
                        .children(icon(h, imageIcon, "krak-support-image")),
                      h.span
                        .class("krak-support-filename")
                        .attr("title", file.name)
                        .children(file.name),
                      Button(h, {
                        variant: "ghost",
                        size: "icon-sm",
                        className: "krak-support-attachment-remove",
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
                .class("krak-support-alert")
                .attr("role", "alert")
                .children(messages.invalidAttachments),
            showDetails &&
              h.label
                .class("krak-support-details")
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
            .class("krak-support-alert")
            .attr("role", "alert")
            .children(messages[status]),
        h.div.class("krak-support-actions").children(
          h.label
            .class("krak-button", "krak-support-attach")
            .attr("data-krak-button", "outline")
            .attr("data-size", "sm")
            .children(
              icon(h, paperclipIcon),
              messages.attach,
              h.input
                .class("krak-support-file")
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
          h.p.class("krak-dialog-description").children(
            messages.directEmail,
            " ",
            h.a
              .class("krak-support-link")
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
      .class("krak-support-page", h.props.className)
      .attr("aria-labelledby", titleId)
      .children(
        h.header
          .class("krak-support-page-header")
          .children(
            h.h1
              .class("krak-support-page-title")
              .attr("id", titleId)
              .children(title),
            description &&
              h.p.class("krak-support-page-description").children(description),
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
      className: h.props.className,
      open: model.open,
      dismissDisabled: status === "pending",
      triggerLabel: messages.title,
      title: success
        ? h.span
            .class("krak-support-success-title")
            .children(
              messages.success,
              icon(h, checkIcon, "krak-support-check"),
            )
        : messages.title,
      description: success ? messages.successDescription : messages.description,
      headerRole: success ? "status" : undefined,
      closeLabel: messages.close,
      onOpen: () => SupportMessage.RequestedOpen(),
      onClose: () => SupportMessage.RequestedClose(),
      children: success ? undefined : supportForm(h, model),
    });
  },
});
