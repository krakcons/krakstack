import { Mount } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Dialog } from "../dialog/index.html";
import { dialogCloseIcon } from "../dialog/index";
import { buttonStyle } from "../button/index";
import { Button } from "../button/index.html";
import { Redacted, Result, Schema, Stream } from "effect";
import {
  initialSupportModel,
  supportBehavior,
  SupportMessage,
  type SupportModel,
  supportOptions,
} from "./index";
import {
  defaultSupportStyles as styles,
  screenshotAccept,
  supportMessageLimit,
  supportReplyEmailLimit,
  SupportReplyEmail,
} from "./schema";

const ObserveScreenshotPaste = Mount.makeStream(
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
  (h, path: string, style: Html.Style = { width: "1rem", height: "1rem" }) =>
    h.svg
      .style(style)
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

const supportForm = SupportHtml.fragment((h, model: SupportModel) => {
  const { messages, defaultReplyEmail, errorDetails, supportEmail } = h.props;
  const { status, attachments, invalidAttachments } = Redacted.value(
    model.form,
  );
  const showDetails = Boolean(
    errorDetails && Redacted.value(errorDetails).trim(),
  );
  const pending = status === "pending";
  const pickerId = h.id("support-files");
  const directEmail =
    Schema.decodeUnknownOption(SupportReplyEmail)(supportEmail);
  if (status === "success") {
    return h.div
      .style(styles.header)
      .attr("role", "status")
      .children(
        h.h2.style(styles.title).children(messages.success),
        messages.successDescription &&
          h.p.style(styles.description).children(messages.successDescription),
      );
  }
  return h.form
    .style(styles.form)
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
        .style(styles.fieldset)
        .attr("disabled", pending ? "" : undefined)
        .children(
          h.props.askForReplyEmail !== false &&
            h.label.style(styles.label).children(
              h.span(
                messages.replyEmail,
                h.props.askForReplyEmail !== true &&
                  messages.optional &&
                  h.span
                    .style(styles.optional)
                    .children(` (${messages.optional})`),
              ),
              h.input
                .style(styles.input)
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
            ),
          h.textarea
            .style(styles.textarea)
            .attr("name", "message")
            .attr("aria-label", messages.title)
            .attr("placeholder", messages.placeholder)
            .attr("rows", "8")
            .attr("maxlength", String(supportMessageLimit))
            .attr("required", "")
            .onMount(ObserveScreenshotPaste()),
          attachments.length > 0 &&
            h.ul.style(styles.attachments).children(
              attachments.map((file, index) =>
                h.li
                  .key(String(index))
                  .style(styles.attachment)
                  .children(
                    h.span
                      .style(styles.attachmentMedia)
                      .children(
                        icon(h, imageIcon, {
                          width: "0.875rem",
                          height: "0.875rem",
                        }),
                      ),
                    h.span
                      .style(styles.filename)
                      .attr("title", file.name)
                      .children(file.name),
                    Button(h, {
                      variant: "ghost",
                      size: "icon-sm",
                      style: styles.attachmentRemove,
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
              .style(styles.alert)
              .attr("role", "alert")
              .children(messages.invalidAttachments),
          showDetails &&
            h.label
              .style(styles.details)
              .children(
                h.input
                  .attr("type", "checkbox")
                  .attr("checked", "")
                  .attr("name", "includeErrorDetails"),
                messages.includeErrorDetails,
              ),
        ),
      (status === "failed" || status === "invalid") &&
        h.p
          .style(styles.alert)
          .attr("role", "alert")
          .children(messages[status]),
      h.div.style(styles.actions).children(
        h.label
          .attr("data-krak-button", "")
          .style(
            buttonStyle({
              variant: "outline",
              size: "sm",
              style: styles.attach,
            }),
          )
          .children(
            icon(h, paperclipIcon),
            messages.attach,
            h.input
              .style(styles.file)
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
        h.p.style(styles.description).children(
          messages.directEmail,
          " ",
          h.a
            .style(styles.link)
            .attr(
              "href",
              `mailto:${encodeURIComponent(directEmail.value).replace(/%40/g, "@")}`,
            )
            .children(directEmail.value),
        ),
    );
});

const inlineBehavior = {
  ...supportBehavior,
  init: SupportHtml.init(() => initialSupportModel(true)),
};

export const SupportFormHtml = SupportHtml.make({
  ...inlineBehavior,
  view: (h, model) => supportForm(h, model),
});

export const SupportPageHtml = SupportHtml.make({
  ...inlineBehavior,
  view: (h, model) => {
    const { title, description } = h.props.messages;
    const titleId = h.id("support-title");
    return h.section
      .style(styles.page)
      .attr("aria-labelledby", titleId)
      .children(
        h.header
          .style(styles.pageHeader)
          .children(
            h.h1.style(styles.pageTitle).attr("id", titleId).children(title),
            description &&
              h.p.style(styles.pageDescription).children(description),
          ),
        supportForm(h, model),
      );
  },
});

export const SupportDialogHtml = SupportHtml.make({
  ...supportBehavior,
  view: (h, model) => {
    const { messages } = h.props;
    const { status } = Redacted.value(model.form);
    const success = status === "success";
    return Dialog(h, {
      open: model.open,
      dismissDisabled: status === "pending",
      triggerLabel: messages.title,
      title: success
        ? h.span
            .style({ display: "contents" })
            .children(messages.success, icon(h, checkIcon, styles.check))
        : messages.title,
      description: success ? messages.successDescription : messages.description,
      headerRole: success ? "status" : undefined,
      closeLabel: messages.close,
      closeStyle: success ? "text" : "icon",
      onOpen: () => SupportMessage.RequestedOpen(),
      onClose: () => SupportMessage.RequestedClose(),
      children: success ? undefined : supportForm(h, model),
    });
  },
});
