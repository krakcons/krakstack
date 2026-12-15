import { Schema } from "effect";
import { AssetLibraryAccessSchema } from "../../services/assets/library";

export const AssetInputItemSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  mimeType: Schema.String,
  url: Schema.optionalKey(Schema.String),
  updatedAt: Schema.optionalKey(Schema.Date),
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
    kindError: text,
    unsupportedType: text,
    publishError: text,
  }),
).annotate({ identifier: "AssetUploadMessages" });

export const AssetUploadPropsSchema = Schema.Struct({
  accept: text,
  supportedTypesOnly: flag,
  scanBeforeProcessing: Schema.optionalKey(
    Schema.Union([Schema.Boolean, Schema.Literal("malware")]),
  ),
  processingLabel: text,
  messages: Schema.optionalKey(AssetUploadMessagesSchema),
}).annotate({ identifier: "AssetUploadProps" });
export type AssetUploadProps = typeof AssetUploadPropsSchema.Type;

export const AssetInputPropsSchema = Schema.Struct({
  label: Schema.String,
  accept: text,
  access: Schema.optionalKey(AssetLibraryAccessSchema),
  replaceId: text,
  uploadTrigger: Schema.optionalKey(Schema.Literal("button")),
  uploadMode: Schema.optionalKey(Schema.Literals(["dialog", "inline"])),
  dialogCloseIcon: flag,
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

export const AssetInputPickerPropsSchema = AssetInputPropsSchema.mapFields(
  ({ assets, access, value }) => ({ assets, access, value }),
).annotate({ identifier: "AssetInputPickerProps" });
export type AssetInputPickerProps = typeof AssetInputPickerPropsSchema.Type;

export const AssetPublicationPhase = Schema.Literals([
  "scanning",
  "scanning-malware",
  "processing",
]);

export const AssetUploadJobSchema = Schema.Struct({
  id: Schema.Int,
  file: Schema.Redacted(Schema.File),
  phase: Schema.Union([
    AssetPublicationPhase,
    Schema.Literals(["uploading", "done", "error", "rejected"]),
  ]),
  progress: Schema.optionalKey(Schema.Finite),
  retryPublication: flag,
  error: text,
}).annotate({ identifier: "AssetUploadJob" });
