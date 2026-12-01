import { Option, Schema } from "effect";
import { EditorContent, useEditor } from "@tiptap/react";
import { EditorState } from "@tiptap/pm/state";
import { closeHistory } from "@tiptap/pm/history";
import {
  useEffect,
  useEffectEvent,
  useId,
  useState,
  type ReactNode,
  type CSSProperties,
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
  ChevronDown,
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
import {
  RichTextDocument,
  RichTextLink,
  type RichTextInline,
  type RichTextMarks,
  type RichTextVariable,
} from "./schema";
import {
  fromTiptapDocument,
  richTextExtensions,
  toTiptapDocument,
} from "./tiptap";

const labels = {
  en: {
    bold: "Bold",
    italic: "Italic",
    underline: "Underline",
    undo: "Undo",
    redo: "Redo",
    link: "Link",
    unlink: "Remove link",
    linkUrl: "Link URL",
    apply: "Apply link",
    variable: "Insert variable",
    paragraph: "Paragraph",
    heading: "Heading",
    bullet: "Bulleted list",
    numbered: "Numbered list",
    toolbar: "Text formatting",
    invalid: "The content is too long or contains an unsupported value.",
    invalidLink: "Enter an HTTPS or mailto link.",
    cancel: "Cancel",
  },
  fr: {
    bold: "Gras",
    italic: "Italique",
    underline: "Souligné",
    undo: "Annuler",
    redo: "Rétablir",
    link: "Lien",
    unlink: "Retirer le lien",
    linkUrl: "URL du lien",
    apply: "Appliquer le lien",
    variable: "Insérer une variable",
    paragraph: "Paragraphe",
    heading: "Titre",
    bullet: "Liste à puces",
    numbered: "Liste numérotée",
    toolbar: "Mise en forme",
    invalid:
      "Le contenu est trop long ou contient une valeur non prise en charge.",
    invalidLink: "Saisissez un lien HTTPS ou mailto.",
    cancel: "Annuler",
  },
};
export type RichTextEditorMessages = { [K in keyof typeof labels.en]: string };
export type RichTextEditorProps = {
  value: RichTextDocument;
  onChange: (value: RichTextDocument) => void;
  label: string;
  variables?: readonly RichTextVariable[];
  disabled?: boolean;
  locale?: string;
  messages?: Partial<Record<string, Partial<RichTextEditorMessages>>>;
  className?: string;
  contentStyle?: CSSProperties;
  /** Plain single-line text with atomic variables, suitable for email headers. */
  singleLine?: boolean;
  /** Limit serialized text, including {{variable}} tokens. */
  maxLength?: number;
};
const externalReplacementMeta = "krakstackExternalReplacement";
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

const inlineContent = (
  inline: RichTextInline,
  variables: readonly RichTextVariable[],
  values?: Readonly<Record<string, string>>,
): ReactNode => {
  let content: ReactNode =
    inline.type === "text"
      ? inline.text
      : (values?.[inline.key] ?? (
          <span
            contentEditable={false}
            data-rich-variable={inline.key}
            className="inline-block rounded bg-indigo-50 px-1.5 font-mono text-[0.85em] text-indigo-800 select-all"
          >
            {`{{${variables.find((variable) => variable.key === inline.key)?.label ?? inline.key}}}`}
          </span>
        ));
  if (inline.marks?.bold) content = <strong>{content}</strong>;
  if (inline.marks?.italic) content = <em>{content}</em>;
  if (inline.marks?.underline) content = <u>{content}</u>;
  if (inline.marks?.href)
    content = (
      <a href={inline.marks.href} className="underline">
        {content}
      </a>
    );
  return content;
};

export const RichTextContent = ({
  value,
  variables = [],
  values,
}: {
  value: RichTextDocument;
  variables?: readonly RichTextVariable[];
  values?: Readonly<Record<string, string>>;
}) => (
  <>
    {value.blocks.map((block, index) => {
      const content = block.content.map((inline, key) => (
        <span key={key}>{inlineContent(inline, variables, values)}</span>
      ));
      if (block.type === "heading")
        return (
          <h2 key={index} className="text-xl font-semibold">
            {content.length ? content : <br />}
          </h2>
        );
      return (
        <div
          key={index}
          data-rich-kind={block.type}
          style={
            block.type === "bullet" || block.type === "numbered"
              ? {
                  display: "list-item",
                  marginLeft: "1.5em",
                  listStyleType: block.type === "bullet" ? "disc" : "decimal",
                }
              : undefined
          }
        >
          {content.length ? content : <br />}
        </div>
      );
    })}
  </>
);

/** Tiptap owns editing; the public value remains a constrained, HTML-free document. */
export const RichTextEditor = ({
  value,
  onChange,
  label,
  variables = [],
  disabled,
  locale: override,
  messages,
  className,
  contentStyle,
  singleLine = false,
  maxLength,
}: RichTextEditorProps) => {
  const locale = useKrakstackLocale(override);
  const copy = {
    ...(locale.startsWith("fr") ? labels.fr : labels.en),
    ...messages?.[locale.split("-")[0] ?? locale],
    ...messages?.[locale],
  };
  const [error, setError] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState(false);
  const [revision, setRevision] = useState(0);
  const id = useId();
  // Extension callbacks stay current without recreating the editor or its history.
  const getMaxLength = useEffectEvent(() => maxLength);
  const getVariables = useEffectEvent(() => variables);
  const editor = useEditor(
    {
      immediatelyRender: false,
      extensions: richTextExtensions({
        singleLine,
        maxLength: () => getMaxLength(),
        variables: () => getVariables(),
        onInvalid: setError,
      }),
      content: toTiptapDocument(value, singleLine),
      editable: !disabled,
      onTransaction: ({ transaction }) => {
        const replacement =
          transaction.getMeta(externalReplacementMeta) === true;
        if (replacement) {
          setError(false);
          setLinkOpen(false);
        }
        if (
          replacement ||
          transaction.docChanged ||
          transaction.selectionSet ||
          transaction.storedMarksSet
        )
          setRevision((current) => current + 1);
      },
      onUpdate: ({ editor }) => {
        const next = fromTiptapDocument(editor.state.doc);
        if (Option.isSome(next)) {
          onChange(next.value);
        }
      },
      editorProps: {
        attributes: {
          role: "textbox",
          "aria-label": label,
          "aria-multiline": String(!singleLine),
          "aria-disabled": String(!!disabled),
          "aria-describedby": error ? `${id}-error` : "",
          class: `focus-visible:ring-ring ${singleLine ? "min-h-10" : "min-h-32"} px-4 py-3 ${contentStyle?.fontSize === undefined ? "text-sm" : ""} ${contentStyle?.lineHeight === undefined ? "leading-relaxed" : ""} outline-none focus-visible:ring-2 focus-visible:ring-inset [&>div]:min-h-[1.5em]`,
        },
        handlePaste: (view, event) => {
          event.preventDefault();
          if (disabled) return true;
          const text = event.clipboardData?.getData("text/plain") ?? "";
          const lines = (
            singleLine
              ? text.replace(/[\r\n]+/g, " ")
              : text.replace(/\r\n?/g, "\n")
          ).split("\n");
          const nodes = lines.map((line) =>
            view.state.schema.nodes.paragraph!.create(
              { kind: "paragraph" },
              line ? view.state.schema.text(line) : undefined,
            ),
          );
          // A slice joins the first/last pasted line to the surrounding paragraph.
          const doc = view.state.schema.topNodeType.create(null, nodes);
          view.dispatch(
            view.state.tr.replaceSelection(doc.slice(1, doc.content.size - 1)),
          );
          return true;
        },
        handleDrop: () => true,
        handleClick: (_view, _position, event) => {
          if (
            event.target instanceof HTMLElement &&
            event.target.closest("a")
          ) {
            event.preventDefault();
            return true;
          }
          return false;
        },
      },
    },
    [singleLine],
  );
  const marks: RichTextMarks = {
    bold: editor?.isActive("bold"),
    italic: editor?.isActive("italic"),
    underline: editor?.isActive("underline"),
    href: editor?.getAttributes("link").href,
  };
  const historyState = {
    undo: editor?.can().undo() ?? false,
    redo: editor?.can().redo() ?? false,
  };
  const focusEditor = () => {
    editor?.view.focus();
    return false;
  };
  const travel = (direction: number) => {
    if (disabled) return;
    if (direction < 0) editor?.chain().focus().undo().run();
    else editor?.chain().focus().redo().run();
  };
  const format = (mark: "bold" | "italic" | "underline") => {
    if (!disabled) editor?.chain().focus().toggleMark(mark).run();
  };
  const insertVariable = (key: string) => {
    if (disabled || !editor) return;
    // A chip insertion is one undo step, separate from typing and atomic deletion.
    editor.view.dispatch(closeHistory(editor.state.tr));
    editor.chain().insertContent({ type: "variable", attrs: { key } }).run();
    editor.view.dispatch(closeHistory(editor.state.tr));
  };
  useEffect(() => {
    if (!editor) return;
    const incoming = editor.schema.nodeFromJSON(
      toTiptapDocument(value, singleLine),
    );
    if (!editor.state.doc.eq(incoming)) {
      // A true external replacement resets history; controlled echoes do not.
      editor.view.updateState(
        EditorState.create({
          schema: editor.schema,
          doc: incoming,
          plugins: editor.state.plugins,
        }),
      );
      editor.view.dispatch(
        editor.state.tr.setMeta(externalReplacementMeta, true),
      );
    }
  }, [editor, value, singleLine]);
  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled, false);
  }, [editor, disabled]);
  useEffect(() => {
    if (!editor) return;
    for (const chip of editor.view.dom.querySelectorAll(
      "[data-rich-variable]",
    )) {
      const key = chip.getAttribute("data-rich-variable");
      const text = `{{${variables.find((variable) => variable.key === key)?.label ?? key}}}`;
      if (chip.textContent !== text) chip.textContent = text;
    }
  }, [editor, variables]);

  return (
    <div
      data-slot="rich-text-editor"
      className={`bg-background text-foreground overflow-hidden rounded-xl border ${className ?? ""}`}
      data-revision={revision}
    >
      <div
        role="group"
        aria-label={copy.toolbar}
        className="bg-muted/30 flex flex-wrap items-center gap-1 border-b p-2"
      >
        <ToolButton
          label={copy.undo}
          disabled={disabled || !historyState.undo}
          onClick={() => travel(-1)}
        >
          <Undo2 />
        </ToolButton>
        <ToolButton
          label={copy.redo}
          disabled={disabled || !historyState.redo}
          onClick={() => travel(1)}
        >
          <Redo2 />
        </ToolButton>
        {!singleLine ? (
          <>
            <span className="mx-1 h-5 border-l" aria-hidden />
            <Select
              disabled={disabled}
              value={editor?.getAttributes("paragraph").kind ?? "paragraph"}
              items={[
                { value: "paragraph", label: copy.paragraph },
                { value: "heading", label: copy.heading },
                { value: "bullet", label: copy.bullet },
                { value: "numbered", label: copy.numbered },
              ]}
              onValueChange={(value) => {
                if (!disabled && value)
                  editor
                    ?.chain()
                    .focus()
                    .updateAttributes("paragraph", { kind: value })
                    .run();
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
              disabled={disabled}
              pressed={!!marks.bold}
              onClick={() => format("bold")}
            >
              <Bold />
            </ToolButton>
            <ToolButton
              label={copy.italic}
              disabled={disabled}
              pressed={!!marks.italic}
              onClick={() => format("italic")}
            >
              <Italic />
            </ToolButton>
            <ToolButton
              label={copy.underline}
              disabled={disabled}
              pressed={!!marks.underline}
              onClick={() => format("underline")}
            >
              <Underline />
            </ToolButton>
            <ToolButton
              label={copy.link}
              disabled={disabled}
              pressed={linkOpen || !!marks.href}
              onClick={() => {
                setLink(marks.href ?? "");
                setLinkError(false);
                setLinkOpen(!linkOpen);
              }}
            >
              <Link2 />
            </ToolButton>
          </>
        ) : null}
        {variables.length ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={disabled}
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="ml-auto text-xs"
                />
              }
            >
              <Braces className="size-3.5" aria-hidden />
              {copy.variable}
              <ChevronDown className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" finalFocus={focusEditor}>
              {variables.map((variable) => (
                <DropdownMenuItem
                  key={variable.key}
                  onClick={() => insertVariable(variable.key)}
                >
                  {variable.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
      {linkOpen ? (
        <div className="flex flex-wrap items-end gap-2 border-b p-3">
          <label className="grid min-w-0 flex-1 gap-1 text-xs">
            {copy.linkUrl}
            <Input
              value={link}
              aria-invalid={linkError}
              placeholder="https://"
              onChange={(event) => setLink(event.target.value)}
            />
          </label>
          <Button
            type="button"
            size="sm"
            disabled={disabled}
            onClick={() => {
              if (!Schema.is(RichTextLink)(link)) {
                setLinkError(true);
                return;
              }
              editor?.chain().focus().setLink({ href: link }).run();
              setLinkOpen(false);
            }}
          >
            {copy.apply}
          </Button>
          {marks.href ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled}
              onClick={() => {
                editor?.chain().focus().unsetLink().run();
                setLinkOpen(false);
                setLinkError(false);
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
            onClick={() => setLinkOpen(false)}
          >
            {copy.cancel}
          </Button>
          {linkError ? (
            <p role="alert" className="text-destructive w-full text-xs">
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
          className="text-destructive px-4 pb-3 text-xs"
        >
          {copy.invalid}
        </p>
      ) : null}
    </div>
  );
};
