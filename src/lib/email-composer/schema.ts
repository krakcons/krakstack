import { Schema } from "effect";

export const EmailExport = Schema.Struct({
  html: Schema.String,
  text: Schema.String,
}).annotate({ identifier: "EmailExport" });
export type EmailExport = typeof EmailExport.Type;

export class EmailComposerExportError extends Schema.TaggedError<
  EmailComposerExportError,
  { readonly brand: unique symbol }
>()("EmailComposerExportError", { cause: Schema.Defect() }) {}
