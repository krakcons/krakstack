import { Schema, Struct } from "effect";
import { defaultSupportClasses } from "./classes";

export const supportMessageLimit = 5000;
export const supportReplyEmailLimit = 254;
export const supportErrorDetailsLimit = 8000;
export const supportScreenshotLimit = 3;
export const supportScreenshotMaxBytes = 5 * 1024 * 1024;

export const screenshotFormats = new Map<
  string,
  {
    extension: string;
    signatures: readonly (readonly [number, readonly number[]])[];
  }
>([
  [
    "image/png",
    { extension: "png", signatures: [[0, [137, 80, 78, 71, 13, 10, 26, 10]]] },
  ],
  ["image/jpeg", { extension: "jpg", signatures: [[0, [255, 216, 255]]] }],
  [
    "image/webp",
    {
      extension: "webp",
      signatures: [
        [0, [82, 73, 70, 70]],
        [8, [87, 69, 66, 80]],
      ],
    },
  ],
]);
export const screenshotAccept = Array.from(screenshotFormats.keys()).join(",");

export const SupportMessage = Schema.Trim.check(
  Schema.isNonEmpty(),
  Schema.isMaxLength(supportMessageLimit),
).annotate({ identifier: "SupportMessage" });

export const SupportReplyEmail = Schema.Trim.check(
  Schema.isMaxLength(supportReplyEmailLimit),
  Schema.isPattern(/^[^\s@,<>]+@[^\s@,<>]+$/),
).annotate({ identifier: "SupportReplyEmail" });

export const SupportScreenshots = Schema.Array(
  Schema.File.check(
    Schema.makeFilter(
      (file) =>
        screenshotFormats.has(file.type) &&
        file.size > 0 &&
        file.size <= supportScreenshotMaxBytes,
    ),
  ),
)
  .check(Schema.isMaxLength(supportScreenshotLimit))
  .annotate({ identifier: "SupportScreenshots" });

export const SupportErrorDetails = Schema.String.check(
  Schema.isNonEmpty(),
  Schema.isMaxLength(supportErrorDetailsLimit),
).annotate({ identifier: "SupportErrorDetails" });

export const SupportRequestSchema = Schema.Struct({
  message: SupportMessage,
  replyEmail: Schema.optionalKey(SupportReplyEmail),
  errorDetails: Schema.optionalKey(SupportErrorDetails),
  attachments: SupportScreenshots,
}).annotate({ identifier: "SupportRequest" });
export type SupportRequest = typeof SupportRequestSchema.Type;

export const SupportFormState = Schema.Struct({
  attachments: Schema.Array(Schema.File),
  invalidAttachments: Schema.Boolean,
  invalidFields: Schema.optional(
    Schema.Array(Schema.Literals(["message", "replyEmail"])),
  ),
  status: Schema.Literals(["idle", "pending", "invalid", "failed", "success"]),
}).annotate({ identifier: "SupportFormState" });
export type SupportFormState = typeof SupportFormState.Type;

const SupportFormMessages = Schema.Struct({
  title: Schema.String,
  description: Schema.optional(Schema.String),
  placeholder: Schema.optional(Schema.String),
  replyEmail: Schema.String,
  replyEmailPlaceholder: Schema.optional(Schema.String),
  attach: Schema.String,
  invalidAttachments: Schema.String,
  removeAttachment: Schema.String,
  submit: Schema.String,
  pending: Schema.String,
  success: Schema.String,
  successDescription: Schema.optional(Schema.String),
  close: Schema.String,
  invalid: Schema.String,
  invalidMessage: Schema.optional(Schema.String),
  invalidReplyEmail: Schema.optional(Schema.String),
  failed: Schema.String,
  includeErrorDetails: Schema.optional(Schema.String),
  optional: Schema.optional(Schema.String),
  directEmail: Schema.optional(Schema.String),
}).annotate({ identifier: "SupportFormMessages" });

export const SupportClassOverrides = Schema.Record(
  Schema.Literals(Struct.keys(defaultSupportClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "SupportClassOverrides" });
export type SupportClassOverrides = typeof SupportClassOverrides.Type;

export const SupportProps = Schema.Struct({
  messages: Schema.optional(SupportFormMessages),
  locale: Schema.optional(Schema.String),
  className: Schema.optional(Schema.String),
  classes: Schema.optional(SupportClassOverrides),
  inline: Schema.optional(Schema.Boolean),
  supportEmail: Schema.optional(Schema.String),
  askForReplyEmail: Schema.optional(Schema.Boolean),
  defaultReplyEmail: Schema.optional(Schema.Redacted(Schema.String)),
  errorDetails: Schema.optional(Schema.Redacted(Schema.String)),
}).annotate({ identifier: "SupportDialogProps" });
export type SupportProps = typeof SupportProps.Type;

export const SupportFormFields = Schema.Struct({
  message: Schema.String,
  replyEmail: Schema.optional(Schema.String),
  includeErrorDetails: Schema.Boolean,
}).annotate({ identifier: "SupportFormFields" });
