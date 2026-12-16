import { Schema } from "effect";
import { AssetLibraryAccessSchema } from "../../library";

export const AssetTableItemSchema = Schema.Struct({
  id: Schema.NonEmptyString,
  name: Schema.String,
  mimeType: Schema.String,
  byteSize: Schema.Finite,
  createdAt: Schema.Date,
  updatedAt: Schema.Date,
  /** Stable, authorized file URL. Do not pass an expiring signed URL. */
  url: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "AssetTableItem" });
export type AssetTableItem = typeof AssetTableItemSchema.Type;

const text = Schema.optionalKey(Schema.String);
export const AssetTableMessagesSchema = Schema.Record(
  Schema.String,
  Schema.Struct({
    id: text,
    name: text,
    type: text,
    size: text,
    created: text,
    updated: text,
    download: text,
    edit: text,
    renameDescription: text,
    renameInvalid: text,
    renameFailed: text,
    save: text,
    replace: text,
    delete: text,
    deleteSelected: text,
    empty: text,
    emptyDescription: text,
    loadFailed: text,
    deleteFailed: text,
    title: text,
    copyLink: text,
    linkCopied: text,
    copyLinkUnavailable: text,
    close: text,
  }),
).annotate({ identifier: "AssetTableMessages" });

export const AssetTablePropsSchema = Schema.Struct({
  assets: Schema.optionalKey(Schema.Array(AssetTableItemSchema)),
  dialogCloseIcon: Schema.optionalKey(Schema.Boolean),
  access: Schema.optionalKey(AssetLibraryAccessSchema),
  locale: text,
  timeZone: text,
  messages: Schema.optionalKey(AssetTableMessagesSchema),
}).annotate({ identifier: "AssetTableProps" });
export type AssetTableSharedProps = typeof AssetTablePropsSchema.Type;

export const AssetActionSchema = Schema.Literals([
  "download",
  "copyLink",
  "edit",
  "replace",
  "delete",
]).annotate({ identifier: "AssetAction" });
export type AssetAction = typeof AssetActionSchema.Type;
