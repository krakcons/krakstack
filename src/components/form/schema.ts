import { Schema } from "effect";

export const FormValueSchema = Schema.Union([
  Schema.String,
  Schema.Boolean,
  Schema.Array(Schema.String),
  Schema.Record(Schema.String, Schema.String),
  Schema.File,
  Schema.Null,
  Schema.Undefined,
]).annotate({ identifier: "FormValue" });
export type FormValue = typeof FormValueSchema.Type;

export const FormValuesSchema = Schema.Record(
  Schema.String,
  FormValueSchema,
).annotate({ identifier: "FormValues" });
export type FormValues = typeof FormValuesSchema.Type;

const field = {
  name: Schema.NonEmptyString,
  label: Schema.String,
  description: Schema.optional(Schema.String),
  optional: Schema.optional(Schema.Boolean),
  required: Schema.optional(Schema.Boolean),
  disabled: Schema.optional(Schema.Boolean),
  errorMessage: Schema.optional(Schema.String),
};
const text = {
  ...field,
  placeholder: Schema.optional(Schema.String),
  autoFocus: Schema.optional(Schema.Boolean),
  original: Schema.optional(Schema.String),
};
const options = {
  ...field,
  options: Schema.Array(
    Schema.Struct({ label: Schema.String, value: Schema.String }),
  ),
  placeholder: Schema.optional(Schema.String),
  searchPlaceholder: Schema.optional(Schema.String),
  emptyLabel: Schema.optional(Schema.String),
  nullable: Schema.optional(Schema.Boolean),
};

export const FormFieldSchema = Schema.Union([
  Schema.Struct({
    ...text,
    kind: Schema.Literal("text"),
    type: Schema.optional(
      Schema.Literals(["text", "email", "password", "url", "tel", "search"]),
    ),
    autoComplete: Schema.optional(Schema.String),
  }),
  Schema.Struct({
    ...text,
    kind: Schema.Literal("textarea"),
    rows: Schema.optional(Schema.Int),
    nullable: Schema.optional(Schema.Boolean),
  }),
  Schema.Struct({ ...field, kind: Schema.Literal("checkbox") }),
  Schema.Struct({ ...options, kind: Schema.Literal("select") }),
  Schema.Struct({ ...options, kind: Schema.Literal("multiSelect") }),
  Schema.Struct({
    ...field,
    kind: Schema.Literal("keyValue"),
    nullable: Schema.optional(Schema.Boolean),
  }),
  Schema.Struct({
    ...field,
    kind: Schema.Literal("file"),
    accept: Schema.optional(Schema.String),
  }),
  Schema.Struct({
    ...field,
    kind: Schema.Literal("image"),
    size: Schema.optional(
      Schema.Struct({
        width: Schema.Number,
        height: Schema.Number,
        suggestedWidth: Schema.optional(Schema.Number),
        suggestedHeight: Schema.optional(Schema.Number),
      }),
    ),
  }),
]).annotate({ identifier: "FormField" });
export type FormField = typeof FormFieldSchema.Type;

export const FormMessagesSchema = Schema.Struct({
  submit: Schema.optional(Schema.String),
  pending: Schema.optional(Schema.String),
  success: Schema.optional(Schema.String),
  failed: Schema.optional(Schema.String),
  invalid: Schema.optional(Schema.String),
  add: Schema.optional(Schema.String),
  remove: Schema.optional(Schema.String),
  key: Schema.optional(Schema.String),
  value: Schema.optional(Schema.String),
  optional: Schema.optional(Schema.String),
  select: Schema.optional(Schema.String),
  reset: Schema.optional(Schema.String),
  revert: Schema.optional(Schema.String),
}).annotate({ identifier: "HtmlFormMessages" });

export const FormGroupSchema = Schema.Struct({
  legend: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  fields: Schema.Array(FormFieldSchema),
}).annotate({ identifier: "FormGroup" });

export const FormPropsSchema = Schema.Struct({
  groups: Schema.Array(FormGroupSchema),
  defaultValues: Schema.optional(Schema.Redacted(FormValuesSchema)),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(Schema.Record(Schema.String, FormMessagesSchema)),
  className: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean),
  dirtyOnly: Schema.optional(Schema.Boolean),
  protectBeforeUnload: Schema.optional(Schema.Boolean),
  showReset: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "HtmlFormProps" });
export type FormProps = typeof FormPropsSchema.Type;

export const FormIssueSchema = Schema.Struct({
  field: Schema.optional(Schema.String),
  message: Schema.String,
}).annotate({ identifier: "FormIssue" });
export type FormIssue = typeof FormIssueSchema.Type;
