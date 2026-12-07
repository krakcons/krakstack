import { Schema, Struct } from "effect";
import { uploadAttachmentClasses } from "./classes";

export const UploadAttachmentStateSchema = Schema.Union([
  Schema.Struct({
    status: Schema.Literals([
      "idle",
      "scanning",
      "scanning-malware",
      "processing",
      "done",
      "cancelled",
    ]),
  }),
  Schema.Struct({
    status: Schema.Literal("uploading"),
    progress: Schema.optional(Schema.Number),
  }),
  Schema.Struct({ status: Schema.Literal("error"), message: Schema.String }),
]).annotate({ identifier: "UploadAttachmentState" });

const Messages = Schema.Struct({
  idle: Schema.String,
  uploading: Schema.String,
  scanning: Schema.optionalKey(Schema.String),
  "scanning-malware": Schema.optionalKey(Schema.String),
  processing: Schema.String,
  done: Schema.String,
  cancelled: Schema.String,
  cancel: Schema.String,
  retry: Schema.String,
  remove: Schema.String,
}).annotate({ identifier: "UploadAttachmentMessages" });

const UploadAttachmentClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(uploadAttachmentClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "UploadAttachmentClassesOverrides" });

export type UploadAttachmentClassesOverrides =
  typeof UploadAttachmentClassesOverridesSchema.Type;

export const UploadAttachmentPropsSchema = Schema.Struct({
  classes: Schema.optional(UploadAttachmentClassesOverridesSchema),
  name: Schema.String,
  description: Schema.optional(Schema.String),
  state: UploadAttachmentStateSchema,
  disabled: Schema.optional(Schema.Boolean),
  className: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(
      Schema.String,
      Messages.mapFields((fields) => ({
        idle: Schema.optional(fields.idle),
        uploading: Schema.optional(fields.uploading),
        scanning: fields.scanning,
        "scanning-malware": fields["scanning-malware"],
        processing: Schema.optional(fields.processing),
        done: Schema.optional(fields.done),
        cancelled: Schema.optional(fields.cancelled),
        cancel: Schema.optional(fields.cancel),
        retry: Schema.optional(fields.retry),
        remove: Schema.optional(fields.remove),
      })),
    ),
  ),
}).annotate({ identifier: "UploadAttachmentProps" });

export type UploadAttachmentSharedProps =
  typeof UploadAttachmentPropsSchema.Type;
export type UploadAttachmentMessages = typeof Messages.Type;
export type UploadAttachmentState = typeof UploadAttachmentStateSchema.Type;
