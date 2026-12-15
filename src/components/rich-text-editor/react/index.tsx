import { Schema } from "effect";
import { EditorContent, useEditor } from "@tiptap/react";
import type { Editor, Extensions, JSONContent } from "@tiptap/core";
import { renderToReactElement } from "@tiptap/static-renderer/pm/react";
import {
  useEffect,
  useEffectEvent,
  useId,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Bold,
  Italic,
  Underline,
  Undo2,
  Redo2,
  Link2,
  Unlink,
  Braces,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { RichTextDocument, RichTextVariable } from "@/lib/rich-text/schema";
import { richTextExtensions, richTextValidation } from "@/lib/rich-text/tiptap";
import { React } from "@/lib/effect-ui-adapter/react";
import { resolveRichTextEditorClasses } from "../classes";
import {
  EditorAction,
  RichTextEditorMessage as Message,
  RichTextEditorModel,
  richTextEditorMessages,
} from "../index";
import type { RichTextEditorSharedProps } from "../schema";
import {
  editorContentClass,
  readEditorStatus,
  refreshMentionLabels,
  replacementMeta,
  replaceRichText,
  runEditorAction,
} from "../engine";

export type { RichTextEditorMessages } from "../schema";
export type RichTextEditorProps = RichTextEditorSharedProps & {
  onChange: (value: JSONContent) => void;
  contentStyle?: CSSProperties;
  /** Replace the default extension set, e.g. with React Email's StarterKit. */
  extensions?: Extensions;
  onReady?: (editor: Editor) => void;
};

const ToolButton = ({
  label,
  children,
  onClick,
  pressed,
  disabled,
}: {
  label: string;
  children: ReactNode;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
}) => (
  <Button
    type="button"
    size="icon-sm"
    variant={pressed ? "secondary" : "ghost"}
    aria-label={label}
    title={label}
    aria-pressed={pressed}
    disabled={disabled}
    onPointerDown={(event) => event.preventDefault()}
    onClick={onClick}
  >
    {children}
  </Button>
);

/** Tiptap's static React renderer, not a KrakStack document renderer. */
export const RichTextContent = ({
  value,
  variables = [],
  values,
}: {
  value: JSONContent;
  variables?: readonly RichTextVariable[];
  values?: Readonly<Record<string, string>>;
}) =>
  renderToReactElement({
    extensions: richTextExtensions({ variables: () => variables }),
    content: Schema.decodeSync(RichTextDocument)(value),
    options: {
      nodeMapping: {
        mention: ({ node }) => {
          const key = Schema.decodeUnknownSync(RichTextVariable.fields.key)(
            node.attrs.id,
          );
          return (
            values?.[key] ??
            `{{${variables.find((variable) => variable.key === key)?.label ?? key}}}`
          );
        },
      },
    },
  });

export const RichTextEditor = ({
  classes: classOverrides,
  value,
  onChange,
  label,
  variables = [],
  disabled,
  locale: override,
  messages,
  className,
  contentStyle,
  maxLength,
  extensions,
  onReady,
}: RichTextEditorProps) => {
  const richTextEditorClasses = resolveRichTextEditorClasses(classOverrides);
  const locale = useKrakstackLocale(override);
  const copy = richTextEditorMessages(locale, messages);
  const {
    model: { invalid: error, linkOpen, link, linkError, request },
    send,
  } = React.useView(RichTextEditorModel, {
    value,
    label,
    variables,
    disabled,
    locale,
    messages,
    className,
    maxLength,
  });
  const id = useId();
  const getMaxLength = useEffectEvent(() => maxLength);
  const getVariables = useEffectEvent(() => variables);
  const editor = useEditor(
    {
      immediatelyRender: false,
      extensions: [
        ...(extensions ??
          richTextExtensions({ variables: () => getVariables() })),
        richTextValidation({
          maxLength: () => getMaxLength(),
          onInvalid: (invalid) => send(Message.Invalid({ invalid })),
        }),
      ],
      content: Schema.decodeSync(RichTextDocument)(value),
      editable: !disabled,
      onCreate: ({ editor }) => {
        send(Message.Status({ status: readEditorStatus(editor) }));
        onReady?.(editor);
      },
      onUpdate: ({ editor }) => onChange(editor.getJSON()),
      onTransaction: ({ editor, transaction }) => {
        if (transaction.getMeta(replacementMeta) === true)
          send(Message.Replaced());
        send(Message.Status({ status: readEditorStatus(editor) }));
      },
      editorProps: {
        attributes: {
          role: "textbox",
          "aria-label": label,
          "aria-multiline": "true",
          "aria-disabled": String(!!disabled),
          "aria-describedby": error ? `${id}-error` : "",
          class: `${editorContentClass} ${contentStyle?.fontSize === undefined ? "text-sm" : ""} ${contentStyle?.lineHeight === undefined ? "leading-relaxed" : ""}`,
        },
      },
    },
    [extensions],
  );
  const focusEditor = () => {
    editor?.view.focus();
    return false;
  };
  useEffect(() => {
    if (!editor) return;
    replaceRichText(editor, value);
  }, [editor, value]);
  useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [editor, disabled]);
  useEffect(() => {
    if (!editor) return;
    refreshMentionLabels(editor, variables);
  }, [editor, variables]);
  const applyAction = useEffectEvent((action: typeof EditorAction.Type) => {
    if (editor) runEditorAction(editor, action, variables);
  });
  useEffect(() => {
    if (request) applyAction(request.action);
  }, [request]);
  const act = (action: typeof EditorAction.Type) =>
    send(Message.Action({ action }));
  const format = (
    kind: (typeof EditorAction.Type & { _tag: "Format" })["kind"],
  ) => act(EditorAction.Format({ kind }));
  const block = editor?.isActive("bulletList")
    ? "bullet"
    : editor?.isActive("orderedList")
      ? "numbered"
      : editor?.isActive("heading")
        ? "heading"
        : "paragraph";
  return (
    <div
      data-slot="rich-text-editor"
      className={`bg-background text-foreground overflow-hidden rounded-xl border ${className ?? ""}`}
    >
      <div
        role="group"
        aria-label={copy.toolbar}
        className={richTextEditorClasses.toolbar}
      >
        <ToolButton
          label={copy.undo}
          disabled={disabled || !editor?.can().undo()}
          onClick={() => {
            format("undo");
          }}
        >
          <Undo2 />
        </ToolButton>
        <ToolButton
          label={copy.redo}
          disabled={disabled || !editor?.can().redo()}
          onClick={() => {
            format("redo");
          }}
        >
          <Redo2 />
        </ToolButton>
        <Select
          disabled={disabled || !editor}
          value={block}
          items={[
            { value: "paragraph", label: copy.paragraph },
            { value: "heading", label: copy.heading },
            { value: "bullet", label: copy.bullet },
            { value: "numbered", label: copy.numbered },
          ]}
          onValueChange={(kind) => {
            if (
              kind === "bullet" ||
              kind === "numbered" ||
              kind === "heading" ||
              kind === "paragraph"
            )
              format(kind);
          }}
        >
          <SelectTrigger
            size="sm"
            aria-label={copy.paragraph}
            className="max-w-40 text-xs"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            align="start"
            alignItemWithTrigger={false}
            finalFocus={focusEditor}
          >
            <SelectItem value="paragraph">{copy.paragraph}</SelectItem>
            <SelectItem value="heading">{copy.heading}</SelectItem>
            <SelectItem value="bullet">{copy.bullet}</SelectItem>
            <SelectItem value="numbered">{copy.numbered}</SelectItem>
          </SelectContent>
        </Select>
        <ToolButton
          label={copy.bold}
          disabled={disabled || !editor}
          pressed={editor?.isActive("bold")}
          onClick={() => {
            format("bold");
          }}
        >
          <Bold />
        </ToolButton>
        <ToolButton
          label={copy.italic}
          disabled={disabled || !editor}
          pressed={editor?.isActive("italic")}
          onClick={() => {
            format("italic");
          }}
        >
          <Italic />
        </ToolButton>
        <ToolButton
          label={copy.underline}
          disabled={disabled || !editor}
          pressed={editor?.isActive("underline")}
          onClick={() => {
            format("underline");
          }}
        >
          <Underline />
        </ToolButton>
        <ToolButton
          label={copy.link}
          disabled={disabled || !editor}
          pressed={linkOpen || editor?.isActive("link")}
          onClick={() => send(Message.ToggleLink())}
        >
          <Link2 />
        </ToolButton>
        {variables.length ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={disabled || !editor}
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="ml-auto text-xs"
                />
              }
            >
              <Braces aria-hidden />
              {copy.variable}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" finalFocus={focusEditor}>
              {variables.map((variable) => (
                <DropdownMenuItem
                  key={variable.key}
                  onClick={() => {
                    if (disabled || !editor) return;
                    act(EditorAction.Insert({ key: variable.key }));
                  }}
                >
                  {variable.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
      {linkOpen ? (
        <div className={richTextEditorClasses.linkForm}>
          <label className={richTextEditorClasses.linkField}>
            {copy.linkUrl}
            <Input
              value={link}
              aria-invalid={linkError}
              placeholder="https://"
              onChange={(event) =>
                send(Message.EditLink({ link: event.target.value }))
              }
            />
          </label>
          <Button
            type="button"
            size="sm"
            disabled={disabled}
            onClick={() => send(Message.ApplyLink())}
          >
            {copy.apply}
          </Button>
          {editor?.isActive("link") ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled}
              onClick={() => {
                format("unlink");
              }}
            >
              <Unlink aria-hidden />
              {copy.unlink}
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => send(Message.CloseLink())}
          >
            {copy.cancel}
          </Button>
          {linkError ? (
            <p role="alert" className={richTextEditorClasses.linkError}>
              {copy.invalidLink}
            </p>
          ) : null}
        </div>
      ) : null}
      <EditorContent editor={editor} style={contentStyle} />
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className={richTextEditorClasses.editorError}
        >
          {copy.invalid}
        </p>
      ) : null}
    </div>
  );
};
