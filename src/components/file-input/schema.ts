import { Schema, Struct } from "effect";
import { fileInputClasses } from "./classes";

const AcceptLabel = Schema.declare<(accept: string) => string>(
  (value): value is (accept: string) => string => typeof value === "function",
).annotate({ identifier: "FilePickerAcceptLabel" });

export const FilePickerFilesSchema = Schema.Redacted(
  Schema.Array(Schema.File),
).annotate({ identifier: "FilePickerFiles" });
const FileInputClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(fileInputClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "FileInputClassesOverrides" });

export type FileInputClassesOverrides =
  typeof FileInputClassesOverridesSchema.Type;

export const FilePickerPropsSchema = Schema.Struct({
  classes: Schema.optional(FileInputClassesOverridesSchema),
  accept: Schema.optional(Schema.String),
  canClear: Schema.optional(Schema.Boolean),
  file: Schema.optional(Schema.File),
  files: Schema.optional(Schema.Array(Schema.File)),
  id: Schema.String,
  image: Schema.optional(
    Schema.Struct({
      alt: Schema.String,
      height: Schema.Number,
      src: Schema.optional(Schema.String),
      width: Schema.Number,
    }).annotate({ identifier: "FilePickerImage" }),
  ),
  invalid: Schema.optional(Schema.Boolean),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(
      Schema.String,
      Schema.Struct({
        accepts: Schema.optional(AcceptLabel),
        chooseFile: Schema.optional(Schema.String),
        chooseFiles: Schema.optional(Schema.String),
        deleteFile: Schema.optional(Schema.String),
        dropFile: Schema.optional(Schema.String),
        dropFiles: Schema.optional(Schema.String),
        replaceFile: Schema.optional(Schema.String),
        unsupportedType: Schema.optional(Schema.String),
      }).annotate({ identifier: "FilePickerMessageOverrides" }),
    ),
  ),
  multiple: Schema.optional(Schema.Boolean),
  name: Schema.String,
  required: Schema.optional(Schema.Boolean),
  showImageThumbnails: Schema.optionalKey(Schema.Boolean),
}).annotate({ identifier: "FilePickerProps" });

export type FilePickerSharedProps = typeof FilePickerPropsSchema.Type;
export type FilePickerMessageTranslations = NonNullable<
  FilePickerSharedProps["messages"]
>;
export type FilePickerMessageOverrides = FilePickerMessageTranslations[string];
export type FilePickerMessages = Required<FilePickerMessageOverrides>;
