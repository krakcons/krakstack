import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Markdown } from "effect/ui/html";

export const MarkdownFormat = Schema.Literals([
  "bold",
  "italic",
  "paragraph",
  "heading1",
  "heading2",
  "heading3",
  "bulletList",
  "numberedList",
  "code",
  "strike",
  "link",
  "quote",
  "codeBlock",
  "divider",
  "taskList",
  "undo",
  "redo",
]).annotate({ identifier: "MarkdownFormat" });

export type MarkdownFormat = typeof MarkdownFormat.Type;

export const headingFormats = ["heading1", "heading2", "heading3"] as const;
export const toolbarHeadings = ["paragraph", ...headingFormats] as const;
export const toolbarBlocks = [
  "bulletList",
  "numberedList",
  "taskList",
  "quote",
  "codeBlock",
  "divider",
] as const;
export const slashFormats = [...toolbarHeadings, ...toolbarBlocks] as const;

const MarkdownBlockFormat = Schema.Literals(slashFormats).annotate({
  identifier: "MarkdownBlockFormat",
});

const variableKeyPattern = "[a-zA-Z][a-zA-Z0-9_.-]{0,79}";
export const markdownVariableToken = new RegExp(
  `(?<!\\{)\\{\\{(${variableKeyPattern})\\}\\}(?!\\})`,
  "g",
);

export const MarkdownVariableKey = Schema.String.check(
  Schema.isPattern(new RegExp(`^${variableKeyPattern}$`)),
).annotate({ identifier: "MarkdownVariableKey" });

export const MarkdownInputVariable = Schema.Struct({
  key: MarkdownVariableKey,
  label: Schema.String,
}).annotate({ identifier: "MarkdownInputVariable" });
export type MarkdownInputVariable = typeof MarkdownInputVariable.Type;

const MarkdownCodeLanguage = Schema.String.check(
  Schema.isPattern(/^[^\s`~<>]+$/),
).annotate({ identifier: "MarkdownCodeLanguage" });

export const MarkdownMenuItem = UiSchema.TaggedEnum({
  Block: { format: MarkdownBlockFormat, label: Schema.String },
  Variable: MarkdownInputVariable.fields,
}).annotate({ identifier: "MarkdownInputMenuItem" });

export const MarkdownInputLink = Schema.String.check(
  Schema.isPattern(/^[^\s<>]+$/),
  Schema.makeFilter(Markdown.isAllowedUrl),
).annotate({ identifier: "MarkdownInputLink" });

export const MarkdownToolbar = Schema.Literals([
  "toolbar",
  "selection",
]).annotate({ identifier: "MarkdownInputToolbar" });
export type MarkdownToolbar = typeof MarkdownToolbar.Type;

export const MarkdownTools = Schema.NullOr(
  Schema.Struct({
    kind: Schema.Literals(["selection", "slash"]),
    x: Schema.Number,
    y: Schema.Number,
    items: Schema.Array(MarkdownMenuItem),
    trigger: Schema.optional(MarkdownToolbar),
    toolbarQuery: Schema.optional(Schema.String),
    selectionPosition: Schema.optional(
      Schema.Struct({ x: Schema.Number, y: Schema.Number }),
    ),
    maxHeight: Schema.optional(Schema.Number),
  }),
).annotate({ identifier: "MarkdownTools" });

const MarkdownInputToolbarOptions = Schema.Struct({
  history: Schema.optionalKey(Schema.Boolean),
  headings: Schema.optionalKey(Schema.Boolean),
  inline: Schema.optionalKey(Schema.Boolean),
  blocks: Schema.optionalKey(Schema.Boolean),
}).annotate({ identifier: "MarkdownInputToolbarOptions" });

export const MarkdownInputFeatures = Schema.Struct({
  toolbar: Schema.optionalKey(
    Schema.Union([Schema.Boolean, MarkdownInputToolbarOptions]),
  ),
  selectionToolbar: Schema.optionalKey(Schema.Boolean),
  slashMenu: Schema.optionalKey(Schema.Boolean),
  shortcuts: Schema.optionalKey(Schema.Boolean),
  variables: Schema.optionalKey(Schema.Boolean),
  codeLanguage: Schema.optionalKey(Schema.Boolean),
  formats: Schema.optionalKey(
    Schema.Record(MarkdownFormat, Schema.optionalKey(Schema.Boolean)),
  ),
}).annotate({ identifier: "MarkdownInputFeatures" });
export type MarkdownInputFeatures = typeof MarkdownInputFeatures.Type;

export const MarkdownInputPropsSchema = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  locale: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean),
  className: Schema.optional(Schema.String),
  variables: Schema.optional(Schema.Array(MarkdownInputVariable)),
  codeLanguages: Schema.optional(Schema.Array(MarkdownCodeLanguage)),
  features: Schema.optional(MarkdownInputFeatures),
  messages: Schema.optional(
    Schema.Struct({
      bold: Schema.optional(Schema.String),
      italic: Schema.optional(Schema.String),
      paragraph: Schema.optional(Schema.String),
      heading1: Schema.optional(Schema.String),
      heading2: Schema.optional(Schema.String),
      /** Legacy override for Heading 2. */
      heading: Schema.optional(Schema.String),
      heading3: Schema.optional(Schema.String),
      heading4: Schema.optional(Schema.String),
      heading5: Schema.optional(Schema.String),
      heading6: Schema.optional(Schema.String),
      bulletList: Schema.optional(Schema.String),
      numberedList: Schema.optional(Schema.String),
      code: Schema.optional(Schema.String),
      formatting: Schema.optional(Schema.String),
      unsupported: Schema.optional(Schema.String),
      strike: Schema.optional(Schema.String),
      link: Schema.optional(Schema.String),
      quote: Schema.optional(Schema.String),
      codeBlock: Schema.optional(Schema.String),
      codeLanguage: Schema.optional(Schema.String),
      plainText: Schema.optional(Schema.String),
      divider: Schema.optional(Schema.String),
      taskList: Schema.optional(Schema.String),
      selection: Schema.optional(Schema.String),
      slash: Schema.optional(Schema.String),
      empty: Schema.optional(Schema.String),
      url: Schema.optional(Schema.String),
      apply: Schema.optional(Schema.String),
      remove: Schema.optional(Schema.String),
      cancel: Schema.optional(Schema.String),
      invalidLink: Schema.optional(Schema.String),
      task: Schema.optional(Schema.String),
      undo: Schema.optional(Schema.String),
      redo: Schema.optional(Schema.String),
      insertVariable: Schema.optional(Schema.String),
      placeholder: Schema.optional(Schema.String),
    }).annotate({ identifier: "MarkdownInputMessages" }),
  ),
}).annotate({ identifier: "MarkdownInputProps" });

export type MarkdownInputProps = typeof MarkdownInputPropsSchema.Type;

export const MarkdownSurfaceAction = UiSchema.TaggedEnum({
  Format: {
    format: Schema.Literals(
      MarkdownFormat.literals.filter((format) => format !== "link"),
    ),
  },
  InsertBlock: { format: MarkdownBlockFormat },
  OpenLink: {},
  SetLink: { href: Schema.NullOr(MarkdownInputLink) },
  CloseLink: {},
  ToggleMenu: { trigger: MarkdownToolbar },
  InsertVariable: { key: MarkdownVariableKey, fromSlash: Schema.Boolean },
  SetCodeLanguage: { id: Schema.Int, language: Schema.String },
}).annotate({ identifier: "MarkdownSurfaceAction" });

export const MarkdownSurfaceRequest = Schema.Struct({
  serial: Schema.Int,
  action: MarkdownSurfaceAction,
}).annotate({ identifier: "MarkdownSurfaceRequest" });

export const MarkdownSurfaceArgs = Schema.Struct({
  value: MarkdownInputPropsSchema.fields.value,
  disabled: MarkdownInputPropsSchema.fields.disabled,
  features: MarkdownInputPropsSchema.fields.features,
  request: Schema.NullOr(MarkdownSurfaceRequest),
  slashItems: Schema.Array(MarkdownMenuItem),
  taskLabel: Schema.String,
  headingLabels: Schema.Array(Schema.String),
}).annotate({ identifier: "MarkdownSurfaceArgs" });

export type MarkdownSurfaceArgs = typeof MarkdownSurfaceArgs.Type;
