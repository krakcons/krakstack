import { listLanguages } from "@tanstack/highlight";
import { Schema } from "effect";
import { Component, UiSchema, View } from "effect/ui";
import {
  MarkdownInputPropsSchema,
  MarkdownInputLink,
  MarkdownFormat,
  MarkdownMenuItem,
  MarkdownTools,
  MarkdownToolbar,
  MarkdownVariableKey,
  type MarkdownInputFeatures,
  type MarkdownInputVariable,
} from "./schema";

const defaults = {
  en: {
    bold: "Bold",
    italic: "Italic",
    paragraph: "Paragraph",
    heading1: "Heading 1",
    heading2: "Heading 2",
    heading3: "Heading 3",
    heading4: "Heading 4",
    heading5: "Heading 5",
    heading6: "Heading 6",
    bulletList: "Bulleted list",
    numberedList: "Numbered list",
    code: "Inline code",
    strike: "Strikethrough",
    link: "Link",
    quote: "Quote",
    codeBlock: "Code block",
    codeLanguage: "Code language",
    plainText: "plaintext",
    divider: "Divider",
    taskList: "Task list",
    selection: "Selection formatting",
    slash: "Insert content",
    empty: "No matching options",
    url: "Link URL",
    apply: "Apply",
    remove: "Remove link",
    cancel: "Cancel",
    invalidLink: "Enter a valid web, email, phone, or relative URL.",
    task: "Toggle task",
    undo: "Undo",
    redo: "Redo",
    insertVariable: "Insert variable",
    placeholder: "Press / for options",
    formatting: "Text formatting",
    unsupported:
      "This document contains Markdown that can only be viewed here.",
  },
  fr: {
    bold: "Gras",
    italic: "Italique",
    paragraph: "Paragraphe",
    heading1: "Titre 1",
    heading2: "Titre 2",
    heading3: "Titre 3",
    heading4: "Titre 4",
    heading5: "Titre 5",
    heading6: "Titre 6",
    bulletList: "Liste à puces",
    numberedList: "Liste numérotée",
    code: "Code en ligne",
    strike: "Barré",
    link: "Lien",
    quote: "Citation",
    codeBlock: "Bloc de code",
    codeLanguage: "Langage du code",
    plainText: "plaintext",
    divider: "Séparateur",
    taskList: "Liste de tâches",
    selection: "Mise en forme de la sélection",
    slash: "Insérer du contenu",
    empty: "Aucune option correspondante",
    url: "URL du lien",
    apply: "Appliquer",
    remove: "Retirer le lien",
    cancel: "Annuler",
    invalidLink:
      "Saisissez une URL web, relative, de courriel ou de téléphone valide.",
    task: "Cocher ou décocher la tâche",
    undo: "Annuler la modification",
    redo: "Rétablir la modification",
    insertVariable: "Insérer une variable",
    placeholder: "Tapez / pour afficher les options",
    formatting: "Mise en forme",
    unsupported:
      "Ce document contient du Markdown qui peut seulement être consulté ici.",
  },
};

export const markdownInputMessages = (
  locale: string,
  overrides: typeof MarkdownInputPropsSchema.Type.messages,
) => {
  const copy =
    defaults[locale.toLowerCase().split("-")[0] === "fr" ? "fr" : "en"];
  return {
    ...copy,
    ...overrides,
    heading2: overrides?.heading2 ?? overrides?.heading ?? copy.heading2,
  };
};

export const markdownHeadingLabels = (
  copy: ReturnType<typeof markdownInputMessages>,
) => [
  copy.heading1,
  copy.heading2,
  copy.heading3,
  copy.heading4,
  copy.heading5,
  copy.heading6,
];

const defaultCodeLanguages = listLanguages();

export const markdownCodeLanguages = (
  plainText: string,
  languages: typeof MarkdownInputPropsSchema.Type.codeLanguages,
  current: string,
) => {
  const plainValue = current === "plaintext" ? current : "";
  const options = new Set(languages ?? defaultCodeLanguages);
  if (current) options.add(current);
  options.delete("plaintext");
  return [
    { value: plainValue, label: plainText },
    ...Array.from(options, (value) => ({ value, label: value })),
  ];
};

export const MarkdownInputEvents = UiSchema.TaggedEnum({
  Changed: { value: Schema.String },
}).annotate({ identifier: "MarkdownInputEvents" });

const HistoryAvailability = Schema.Struct({
  undo: Schema.Boolean,
  redo: Schema.Boolean,
}).annotate({ identifier: "MarkdownInputHistoryAvailability" });

export const headingFormats = ["heading1", "heading2", "heading3"] as const;
const ActiveHeading = Schema.NullOr(Schema.Literals(headingFormats));

const SlashHint = Schema.NullOr(
  Schema.Struct({ x: Schema.Number, y: Schema.Number }),
).annotate({ identifier: "MarkdownInputSlashHint" });

const LinkPosition = Schema.Struct({
  x: Schema.Number,
  y: Schema.Number,
  above: Schema.Boolean,
}).annotate({ identifier: "MarkdownInputLinkPosition" });

const CodeBlocks = Schema.Array(
  Schema.Struct({
    id: Schema.Int,
    language: Schema.String,
    left: Schema.Number,
    right: Schema.Number,
    top: Schema.Number,
  }).annotate({ identifier: "MarkdownInputCodeBlock" }),
);

export const MarkdownInputMessage = UiSchema.TaggedEnum({
  Changed: { value: Schema.String },
  Loaded: { supported: Schema.Boolean },
  Format: { format: MarkdownFormat },
  ToolsChanged: { tools: MarkdownTools },
  MarksChanged: {
    marks: Schema.Array(MarkdownFormat),
    heading: ActiveHeading,
  },
  HistoryChanged: { history: HistoryAvailability },
  SlashHintChanged: { hint: SlashHint },
  CodeBlocksChanged: { blocks: CodeBlocks },
  CodeLanguageSelected: { id: Schema.Int, language: Schema.String },
  MenuMoved: { direction: Schema.Literals([-1, 1]) },
  MenuPicked: { index: Schema.optional(Schema.Int) },
  MenuRequested: { trigger: MarkdownToolbar },
  LinkOpened: {
    id: Schema.Int,
    href: Schema.NullOr(Schema.String),
    focus: Schema.Boolean,
    position: LinkPosition,
  },
  LinkPositionChanged: { position: LinkPosition },
  LinkHidden: {},
  LinkEdited: { value: Schema.String },
  LinkApplied: { value: Schema.optional(Schema.String) },
  LinkRemoved: {},
  LinkClosed: {},
}).annotate({ identifier: "MarkdownInputMessage" });

const inlineFormats = ["bold", "italic", "strike", "code"] as const;

export const formatEnabled = (
  features: MarkdownInputFeatures | undefined,
  format: MarkdownFormat,
) => features?.formats?.[format] !== false;

export const selectionToolbarEnabled = (
  features: MarkdownInputFeatures | undefined,
  hasVariables: boolean,
) =>
  features?.selectionToolbar !== false &&
  (hasVariables ||
    [...inlineFormats, "link" as const].some((format) =>
      formatEnabled(features, format),
    ));

export const markdownInlineTools = (
  marks: ReadonlyArray<MarkdownFormat>,
  hasVariables: boolean,
  menuOpen: boolean,
  trigger: MarkdownToolbar,
  features: MarkdownInputFeatures | undefined,
) => {
  const formats = inlineFormats.filter((format) =>
    formatEnabled(features, format),
  );
  const selected = formats.filter((format) => marks.includes(format));
  return {
    items: hasVariables ? ([...formats, "variable"] as const) : formats,
    value: hasVariables && menuOpen ? [...selected, "variable"] : selected,
    toggled: (next: ReadonlyArray<string>) => {
      if (hasVariables && next.includes("variable") !== menuOpen)
        return MarkdownInputMessage.MenuRequested({ trigger });
      const format = formats.find(
        (format) => marks.includes(format) !== next.includes(format),
      );
      return format ? MarkdownInputMessage.Format({ format }) : undefined;
    },
  };
};
const emptyHistory = { undo: false, redo: false };

export const toolbarHistory = ["undo", "redo"] as const;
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

export const markdownToolbarGroups = (
  features: MarkdownInputFeatures | undefined,
  hasVariables: boolean,
) => {
  const toolbar = features?.toolbar;
  if (toolbar === false) return [];
  const groups = [
    { key: "history", formats: toolbarHistory },
    { key: "headings", formats: toolbarHeadings },
    { key: "inline", formats: [...inlineFormats, "link"] as const },
    { key: "blocks", formats: toolbarBlocks },
  ] as const;
  return groups.flatMap(({ key, formats }) => {
    if (toolbar !== true && toolbar?.[key] === false) return [];
    const enabled = formats.filter((format) => formatEnabled(features, format));
    return enabled.length || (key === "inline" && hasVariables)
      ? [{ key, formats: enabled }]
      : [];
  });
};

export const toolbarVariableMenuEnabled = (
  features: MarkdownInputFeatures | undefined,
  trigger: MarkdownToolbar,
  hasVariables: boolean,
) =>
  hasVariables &&
  (trigger === "toolbar"
    ? markdownToolbarGroups(features, true).some(({ key }) => key === "inline")
    : selectionToolbarEnabled(features, true));

export const markdownInsertionMenu = (
  tools: typeof MarkdownTools.Type,
  features: MarkdownInputFeatures | undefined,
  hasVariables: boolean,
) =>
  tools?.kind === "slash" &&
  (tools.trigger
    ? toolbarVariableMenuEnabled(features, tools.trigger, hasVariables)
    : features?.slashMenu !== false)
    ? tools
    : undefined;

export const markdownMenuItems = (
  copy: ReturnType<typeof markdownInputMessages>,
  variables: readonly MarkdownInputVariable[] = [],
  features?: MarkdownInputFeatures,
) => [
  ...slashFormats
    .filter((format) => formatEnabled(features, format))
    .map((format) => MarkdownMenuItem.Block({ format, label: copy[format] })),
  ...(features?.variables === false
    ? []
    : variables.map(MarkdownMenuItem.Variable)),
];

export const markdownMenuKey = (item: typeof MarkdownMenuItem.Type) =>
  item._tag === "Block" ? item.format : `variable:${item.key}`;

const Action = UiSchema.TaggedEnum({
  Format: { format: MarkdownFormat, fromSlash: Schema.Boolean },
  OpenLink: {},
  SetLink: { href: Schema.NullOr(MarkdownInputLink) },
  CloseLink: {},
  ToggleMenu: { trigger: MarkdownToolbar },
  InsertVariable: { key: MarkdownVariableKey, fromSlash: Schema.Boolean },
  SetCodeLanguage: { id: Schema.Int, language: Schema.String },
}).annotate({ identifier: "MarkdownInputAction" });

export const markdownInputOptions = {
  name: "MarkdownInput",
  props: MarkdownInputPropsSchema,
  events: MarkdownInputEvents,
  message: MarkdownInputMessage,
  model: Schema.Struct({
    supported: Schema.NullOr(Schema.Boolean),
    tools: MarkdownTools,
    marks: Schema.Array(MarkdownFormat),
    heading: ActiveHeading,
    history: HistoryAvailability,
    slashHint: SlashHint,
    codeBlocks: CodeBlocks,
    active: Schema.Int,
    link: Schema.NullOr(
      Schema.Struct({
        id: Schema.Int,
        position: LinkPosition,
        focus: Schema.Boolean,
        value: Schema.String,
        existing: Schema.Boolean,
        invalid: Schema.Boolean,
      }),
    ),
    request: Schema.NullOr(
      Schema.Struct({ serial: Schema.Int, action: Action }),
    ),
  }).annotate({ identifier: "MarkdownInputModel" }),
  restore: false,
} as const;

export const markdownSurfaceArgs = {
  value: MarkdownInputPropsSchema.fields.value,
  disabled: MarkdownInputPropsSchema.fields.disabled,
  request: markdownInputOptions.model.fields.request,
  slashItems: Schema.Array(MarkdownMenuItem),
  taskLabel: Schema.String,
  headingLabels: Schema.Array(Schema.String),
  features: MarkdownInputPropsSchema.fields.features,
};

const definition = Component.define(markdownInputOptions);

type Model = typeof markdownInputOptions.model.Type;
type Message = typeof MarkdownInputMessage.Type;
type Event = typeof MarkdownInputEvents.Type;
type Update = Component.Update<
  Model,
  Message,
  Event,
  typeof MarkdownInputPropsSchema.Type
>;

const request = ($: Update, action: typeof Action.Type) =>
  $.evolve({ request: { serial: ($.model.request?.serial ?? 0) + 1, action } });

const update = (
  $: Update,
  message: Message,
): Component.Step<Model, Message, Event> => {
  switch (message._tag) {
    case "Loaded":
      return $.evolve({
        supported: message.supported,
        tools: null,
        marks: [],
        heading: null,
        history: emptyHistory,
        slashHint: null,
        codeBlocks: [],
        link: null,
      });
    case "Changed":
      return $.props.disabled
        ? $
        : $.emit(MarkdownInputEvents.Changed({ value: message.value }));
    case "Format":
      return $.props.disabled ||
        !$.model.supported ||
        !formatEnabled($.props.features, message.format) ||
        ((message.format === "undo" || message.format === "redo") &&
          !$.model.history[message.format])
        ? $
        : request(
            $,
            message.format === "link"
              ? Action.OpenLink()
              : Action.Format({ format: message.format, fromSlash: false }),
          );
    case "ToolsChanged": {
      const active =
        $.model.tools?.kind === message.tools?.kind &&
        $.model.tools?.items.map(markdownMenuKey).join(",") ===
          message.tools?.items.map(markdownMenuKey).join(",")
          ? $.model.active
          : 0;
      return $.evolve({ tools: message.tools, active });
    }
    case "MenuMoved": {
      const count = $.model.tools?.items.length ?? 0;
      return count
        ? $.evolve({
            active: ($.model.active + message.direction + count) % count,
          })
        : $;
    }
    case "MarksChanged":
      return $.evolve({ marks: message.marks, heading: message.heading });
    case "HistoryChanged":
      return $.evolve({ history: message.history });
    case "SlashHintChanged":
      return $.evolve({ slashHint: message.hint });
    case "CodeBlocksChanged":
      return $.evolve({ codeBlocks: message.blocks });
    case "CodeLanguageSelected": {
      const block = $.model.codeBlocks.find(({ id }) => id === message.id);
      return $.props.disabled ||
        $.props.features?.codeLanguage === false ||
        !$.model.supported ||
        !block ||
        message.language === block.language ||
        (message.language !== "" &&
          !($.props.codeLanguages ?? defaultCodeLanguages).includes(
            message.language,
          ))
        ? $
        : request(
            $,
            Action.SetCodeLanguage({
              id: message.id,
              language: message.language,
            }),
          );
    }
    case "MenuPicked": {
      const tools = $.model.tools;
      if ($.props.disabled || tools?.kind !== "slash") return $;
      const item = tools.items[message.index ?? $.model.active];
      if (!item) return $;
      const fromSlash = tools.trigger === undefined;
      if (fromSlash && $.props.features?.slashMenu === false) return $;
      if (item._tag === "Block")
        return fromSlash && formatEnabled($.props.features, item.format)
          ? request($, Action.Format({ format: item.format, fromSlash }))
          : $;
      return $.props.features?.variables !== false &&
        $.props.variables?.some(({ key }) => key === item.key)
        ? request(
            $,
            Action.InsertVariable({
              key: item.key,
              fromSlash,
            }),
          )
        : $;
    }
    case "MenuRequested":
      return $.props.disabled ||
        !$.model.supported ||
        !toolbarVariableMenuEnabled(
          $.props.features,
          message.trigger,
          $.props.features?.variables !== false && !!$.props.variables?.length,
        )
        ? $
        : request($, Action.ToggleMenu({ trigger: message.trigger }));
    case "LinkOpened":
      return $.evolve({
        link: {
          id: message.id,
          position: message.position,
          focus: message.focus,
          value: message.href ?? "",
          existing: message.href !== null,
          invalid: false,
        },
        tools: null,
      });
    case "LinkPositionChanged":
      return $.model.link
        ? $.evolve({ link: { ...$.model.link, position: message.position } })
        : $;
    case "LinkHidden":
      return $.evolve({ link: null });
    case "LinkEdited":
      return $.model.link
        ? $.evolve({
            link: { ...$.model.link, value: message.value, invalid: false },
          })
        : $;
    case "LinkApplied": {
      if (
        $.props.disabled ||
        !formatEnabled($.props.features, "link") ||
        !$.model.link
      )
        return $;
      const value = message.value ?? $.model.link.value;
      const href = value.trim();
      return Schema.is(MarkdownInputLink)(href)
        ? request($, Action.SetLink({ href }))
        : $.evolve({ link: { ...$.model.link, value, invalid: true } });
    }
    case "LinkRemoved":
      return $.props.disabled || !formatEnabled($.props.features, "link")
        ? $
        : request($, Action.SetLink({ href: null }));
    case "LinkClosed":
      return request($, Action.CloseLink());
  }
};

interface MarkdownInputBehaviours {
  init: () => Model;
  update: typeof update;
}

export const markdownInputBehaviours: MarkdownInputBehaviours = {
  init: () => ({
    supported: null,
    request: null,
    tools: null,
    marks: [],
    heading: null,
    history: emptyHistory,
    slashHint: null,
    codeBlocks: [],
    active: 0,
    link: null,
  }),
  update: definition.update(update),
};

export const MarkdownInputModel = definition.make({
  ...markdownInputBehaviours,
  view: () => View.text(""),
});
