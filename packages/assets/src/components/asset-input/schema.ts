import { Schema } from "effect";

export const AssetInputItemSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  mimeType: Schema.String,
  url: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "AssetInputItem" });
export type AssetInputItem = typeof AssetInputItemSchema.Type;

const text = Schema.optionalKey(Schema.String);
const flag = Schema.optionalKey(Schema.Boolean);
export const AssetKindSchema = Schema.Literals([
  "document",
  "image",
  "video",
  "caption",
]);
export type AssetKind = typeof AssetKindSchema.Type;

export const AssetUploadMessagesSchema = Schema.Record(
  Schema.String,
  Schema.Struct({
    upload: text,
    close: text,
    cancel: text,
    dialogTitle: text,
    dialogDescription: text,
    libraryDialogTitle: text,
    libraryDialogDescription: text,
    uploadError: text,
    publishError: text,
  }),
).annotate({ identifier: "AssetUploadMessages" });

export const AssetUploadPropsSchema = Schema.Struct({
  accept: text,
  processingLabel: text,
  messages: Schema.optionalKey(AssetUploadMessagesSchema),
}).annotate({ identifier: "AssetUploadProps" });
export type AssetUploadProps = typeof AssetUploadPropsSchema.Type;

export const AssetInputPropsSchema = Schema.Struct({
  label: Schema.String,
  assets: Schema.optionalKey(Schema.Array(AssetInputItemSchema)),
  kind: Schema.optionalKey(AssetKindSchema),
  value: Schema.optionalKey(
    Schema.Union([Schema.String, Schema.Array(Schema.String)]),
  ),
  multiple: flag,
  disabled: flag,
  locale: text,
  messages: Schema.optionalKey(
    Schema.Record(
      Schema.String,
      Schema.Struct({
        placeholder: text,
        multiplePlaceholder: text,
        empty: text,
        selected: text,
        remove: text,
      }),
    ),
  ),
  uploader: Schema.optionalKey(AssetUploadPropsSchema),
}).annotate({ identifier: "AssetInputProps" });
export type AssetInputSharedProps = typeof AssetInputPropsSchema.Type;

export const AssetUploadJobSchema = Schema.Struct({
  id: Schema.Int,
  file: Schema.Redacted(Schema.File),
  phase: Schema.Literals([
    "uploading",
    "processing",
    "done",
    "error",
    "rejected",
  ]),
  progress: Schema.optionalKey(Schema.Finite),
  retryPublication: flag,
  error: text,
}).annotate({ identifier: "AssetUploadJob" });
