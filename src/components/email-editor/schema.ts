import { Schema, Struct } from "effect";
import { emailEditorClasses } from "./classes";
import { EmailDocument } from "@/lib/email-document/schema";
import { RichTextVariable } from "@/lib/email-document/legacy-rich-text/schema";
import { defaultMessages } from "./labels";

export type EmailEditorMessages = {
  [K in keyof typeof defaultMessages.en]: string;
};
const Overrides = Schema.Struct({
  edit: Schema.optional(Schema.String),
  preview: Schema.optional(Schema.String),
  subject: Schema.optional(Schema.String),
  preheader: Schema.optional(Schema.String),
  add: Schema.optional(Schema.String),
  text: Schema.optional(Schema.String),
  button: Schema.optional(Schema.String),
  code: Schema.optional(Schema.String),
  logo: Schema.optional(Schema.String),
  image: Schema.optional(Schema.String),
  divider: Schema.optional(Schema.String),
  spacer: Schema.optional(Schema.String),
  content: Schema.optional(Schema.String),
  properties: Schema.optional(Schema.String),
  select: Schema.optional(Schema.String),
  alignment: Schema.optional(Schema.String),
  left: Schema.optional(Schema.String),
  center: Schema.optional(Schema.String),
  right: Schema.optional(Schema.String),
  paddingTop: Schema.optional(Schema.String),
  paddingBottom: Schema.optional(Schema.String),
  width: Schema.optional(Schema.String),
  height: Schema.optional(Schema.String),
  src: Schema.optional(Schema.String),
  alt: Schema.optional(Schema.String),
  label: Schema.optional(Schema.String),
  destination: Schema.optional(Schema.String),
  url: Schema.optional(Schema.String),
  variable: Schema.optional(Schema.String),
  insertVariable: Schema.optional(Schema.String),
  close: Schema.optional(Schema.String),
  duplicate: Schema.optional(Schema.String),
  remove: Schema.optional(Schema.String),
  background: Schema.optional(Schema.String),
  surface: Schema.optional(Schema.String),
  primary: Schema.optional(Schema.String),
  primaryText: Schema.optional(Schema.String),
  foreground: Schema.optional(Schema.String),
  font: Schema.optional(Schema.String),
  sans: Schema.optional(Schema.String),
  serif: Schema.optional(Schema.String),
  mono: Schema.optional(Schema.String),
  branding: Schema.optional(Schema.String),
  invalid: Schema.optional(Schema.String),
  newText: Schema.optional(Schema.String),
  newButton: Schema.optional(Schema.String),
  newImage: Schema.optional(Schema.String),
  empty: Schema.optional(Schema.String),
  editElement: Schema.optional(Schema.String),
  local: Schema.optional(Schema.String),
});
const EmailEditorClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(emailEditorClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "EmailEditorClassesOverrides" });

export type EmailEditorClassesOverrides =
  typeof EmailEditorClassesOverridesSchema.Type;

export const EmailEditorPropsSchema = Schema.Struct({
  classes: Schema.optional(EmailEditorClassesOverridesSchema),
  value: EmailDocument,
  variables: Schema.optional(Schema.Array(RichTextVariable)),
  requiredVariables: Schema.optional(Schema.Array(Schema.String)),
  disabled: Schema.optional(Schema.Boolean),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(Schema.String, Schema.UndefinedOr(Overrides)),
  ),
}).annotate({ identifier: "EmailEditorProps" });
export type EmailEditorSharedProps = typeof EmailEditorPropsSchema.Type;
