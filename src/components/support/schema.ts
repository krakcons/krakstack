import { Schema } from "effect";
import type { Html } from "@effect/ui/html";
import { theme } from "../../lib/theme";
import { defaultDialogStyles } from "../dialog/index";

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
  status: Schema.Literals(["idle", "pending", "invalid", "failed", "success"]),
}).annotate({ identifier: "SupportFormState" });
export type SupportFormState = typeof SupportFormState.Type;

const field = {
  width: "100%",
  boxSizing: "border-box",
  borderRadius: theme.radii.control,
  border: `1px solid ${theme.colors.input}`,
  backgroundColor: "transparent",
  padding: `${theme.space.sm} ${theme.space.md}`,
  fontFamily: "inherit",
  fontSize: theme.fontSizes.small,
} as const satisfies Html.Style;

export const defaultSupportStyles = {
  header: defaultDialogStyles.header,
  title: defaultDialogStyles.title,
  description: defaultDialogStyles.description,
  page: {
    marginInline: "auto",
    display: "grid",
    width: "100%",
    maxWidth: "36rem",
    gap: "2rem",
    alignSelf: "start",
  },
  pageHeader: { display: "grid", gap: "0.75rem" },
  pageTitle: {
    fontSize: "2rem",
    fontWeight: "600",
    letterSpacing: "-0.025em",
    margin: "0",
  },
  pageDescription: { color: theme.colors.muted, margin: "0" },
  form: { display: "grid", gap: theme.space.lg, minWidth: "0" },
  fieldset: {
    display: "grid",
    gap: "1rem",
    minWidth: "0",
    margin: "0",
    padding: "0",
    border: "0",
  },
  label: {
    display: "grid",
    gap: "0.5rem",
    fontSize: "0.875rem",
    fontWeight: "500",
  },
  optional: { fontWeight: "400", color: theme.colors.muted },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: "0.5rem",
  },
  attachments: {
    display: "flex",
    minWidth: "0",
    flexWrap: "wrap",
    gap: "0.5rem",
    listStyle: "none",
    padding: "0",
    margin: "0",
  },
  attachment: {
    display: "inline-flex",
    maxWidth: "100%",
    minWidth: "0",
    alignItems: "center",
    gap: "0.375rem",
    borderRadius: theme.radii.control,
    border: `1px solid ${theme.colors.border}`,
    backgroundColor: `var(--card, ${theme.colors.surface})`,
    color: `var(--card-foreground, ${theme.colors.onSurface})`,
    padding: "0.25rem 0.25rem 0.25rem 0.375rem",
    fontSize: "0.75rem",
    lineHeight: "1",
  },
  attachmentMedia: {
    display: "grid",
    placeItems: "center",
    flexShrink: "0",
    width: "1.75rem",
    height: "1.75rem",
    borderRadius: `calc(${theme.radii.control} - 2px)`,
    backgroundColor: `var(--muted, ${theme.colors.accent})`,
    color: theme.colors.text,
  },
  attachmentRemove: {
    width: "1.5rem",
    height: "1.5rem",
  },
  filename: {
    minWidth: "0",
    fontWeight: "500",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  attach: {
    position: "relative",
    width: "fit-content",
    marginInlineEnd: "auto",
  },
  file: {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    cursor: "pointer",
    opacity: "0",
  },
  alert: {
    fontSize: "0.875rem",
    color: theme.colors.danger,
    margin: "0",
  },
  details: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "0.875rem",
    fontWeight: "500",
  },
  link: {
    overflowWrap: "anywhere",
    textDecoration: "underline",
    textUnderlineOffset: "0.25rem",
  },
  check: {
    color: theme.colors.primary,
    width: "1rem",
    height: "1rem",
  },
  input: field,
  textarea: { ...field, minHeight: "11rem", resize: "vertical" },
} as const satisfies Record<string, Html.Style>;

export const SupportProps = Schema.Struct({
  messages: Schema.Struct({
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
    failed: Schema.String,
    includeErrorDetails: Schema.optional(Schema.String),
    optional: Schema.optional(Schema.String),
    directEmail: Schema.optional(Schema.String),
  }),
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
