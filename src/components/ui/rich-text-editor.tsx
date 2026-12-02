import { Schema } from "effect";
import { EditorContent, useEditor } from "@tiptap/react";
import type { Editor, Extensions, JSONContent } from "@tiptap/core";
import { EditorState } from "@tiptap/pm/state";
import { closeHistory } from "@tiptap/pm/history";
import { renderToReactElement } from "@tiptap/static-renderer/pm/react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useState,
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
import {
  RichTextDocument,
  RichTextLink,
  RichTextVariable,
} from "@/lib/rich-text/schema";
import { richTextExtensions, richTextValidation } from "@/lib/rich-text/tiptap";
// Portable registry defaults follow KrakStack's locale/messages convention.
// The documentation site supplies its Paraglide messages through `messages`.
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
    cancel: "Cancel",
    variable: "Insert variable",
    paragraph: "Paragraph",
    heading: "Heading",
    bullet: "Bulleted list",
    numbered: "Numbered list",
    toolbar: "Text formatting",
    invalid: "The content is too long or contains an unsupported value.",
    invalidLink: "Enter an HTTPS or mailto link.",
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
    cancel: "Annuler",
    variable: "Insérer une variable",
    paragraph: "Paragraphe",
    heading: "Titre",
    bullet: "Liste à puces",
    numbered: "Liste numérotée",
    toolbar: "Mise en forme",
    invalid:
      "Le contenu est trop long ou contient une valeur non prise en charge.",
    invalidLink: "Saisissez un lien HTTPS ou mailto.",
  },
};
export type RichTextEditorMessages = { [K in keyof typeof labels.en]: string };
export type RichTextEditorProps = {
  /** Native Tiptap JSON: { type: "doc", content: [...] }. */
  value: JSONContent;
  onChange: (value: JSONContent) => void;
  label: string;
  variables?: readonly RichTextVariable[];
  disabled?: boolean;
  locale?: string;
  messages?: Partial<Record<string, Partial<RichTextEditorMessages>>>;
  className?: string;
  contentStyle?: CSSProperties;
  maxLength?: number;
  /** Replace the default extension set, e.g. with React Email's StarterKit. */
  extensions?: Extensions;
  onReady?: (editor: Editor) => void;
};
const replacementMeta = "krakstackExternalReplacement";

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
  const locale = useKrakstackLocale(override);
  const language = locale.startsWith("fr") ? "fr" : "en";
  const copy = {
    ...labels[language],
    ...messages?.[language],
    ...messages?.[locale],
  };
  const [error, setError] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState(false);
  const [revision, setRevision] = useState(0);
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
          onInvalid: setError,
        }),
      ],
      content: Schema.decodeSync(RichTextDocument)(value),
      editable: !disabled,
      onCreate: ({ editor }) => onReady?.(editor),
      onUpdate: ({ editor }) => onChange(editor.getJSON()),
      onTransaction: ({ transaction }) => {
        const replacement = transaction.getMeta(replacementMeta) === true;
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
      editorProps: {
        attributes: {
          role: "textbox",
          "aria-label": label,
          "aria-multiline": "true",
          "aria-disabled": String(!!disabled),
          "aria-describedby": error ? `${id}-error` : "",
          class: `min-h-40 px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${contentStyle?.fontSize === undefined ? "text-sm" : ""} ${contentStyle?.lineHeight === undefined ? "leading-relaxed" : ""} [&_h1]:text-2xl [&_h2]:text-xl [&_h3]:text-lg [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_pre]:rounded [&_pre]:bg-muted [&_pre]:p-3`,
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
    const incoming = editor.schema.nodeFromJSON(
      Schema.decodeSync(RichTextDocument)(value),
    );
    incoming.check();
    if (!editor.state.doc.eq(incoming)) {
      editor.view.updateState(
        EditorState.create({
          schema: editor.schema,
          doc: incoming,
          plugins: editor.state.plugins,
        }),
      );
      editor.view.dispatch(editor.state.tr.setMeta(replacementMeta, true));
    }
  }, [editor, value]);
  useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [editor, disabled]);
  useEffect(() => {
    if (!editor) return;
    for (const chip of editor.view.dom.querySelectorAll(
      '[data-type="mention"]',
    )) {
      const key = chip.getAttribute("data-id");
      const text = `{{${variables.find((variable) => variable.key === key)?.label ?? key}}}`;
      if (chip.textContent !== text) chip.textContent = text;
    }
  }, [editor, variables]);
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
      data-revision={revision}
      className={`bg-background text-foreground overflow-hidden rounded-xl border ${className ?? ""}`}
    >
      <div
        role="group"
        aria-label={copy.toolbar}
        className="bg-muted/30 flex flex-wrap items-center gap-1 border-b p-2"
      >
        <ToolButton
          label={copy.undo}
          disabled={disabled || !editor?.can().undo()}
          onClick={() => {
            editor?.chain().focus().undo().run();
          }}
        >
          <Undo2 />
        </ToolButton>
        <ToolButton
          label={copy.redo}
          disabled={disabled || !editor?.can().redo()}
          onClick={() => {
            editor?.chain().focus().redo().run();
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
            if (disabled || !editor) return;
            if (kind === "bullet")
              editor.chain().focus().toggleBulletList().run();
            else if (kind === "numbered")
              editor.chain().focus().toggleOrderedList().run();
            else if (kind === "heading")
              editor
                .chain()
                .focus()
                .clearNodes()
                .setHeading({ level: 2 })
                .run();
            else editor.chain().focus().clearNodes().setParagraph().run();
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
            editor?.chain().focus().toggleBold().run();
          }}
        >
          <Bold />
        </ToolButton>
        <ToolButton
          label={copy.italic}
          disabled={disabled || !editor}
          pressed={editor?.isActive("italic")}
          onClick={() => {
            editor?.chain().focus().toggleItalic().run();
          }}
        >
          <Italic />
        </ToolButton>
        <ToolButton
          label={copy.underline}
          disabled={disabled || !editor}
          pressed={editor?.isActive("underline")}
          onClick={() => {
            editor?.chain().focus().toggleUnderline().run();
          }}
        >
          <Underline />
        </ToolButton>
        <ToolButton
          label={copy.link}
          disabled={disabled || !editor}
          pressed={linkOpen || editor?.isActive("link")}
          onClick={() => {
            setLink(editor?.getAttributes("link").href ?? "");
            setLinkError(false);
            setLinkOpen(!linkOpen);
          }}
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
                    editor.view.dispatch(closeHistory(editor.state.tr));
                    editor.commands.insertContent({
                      type: "mention",
                      attrs: { id: variable.key, label: variable.label },
                    });
                    editor.view.dispatch(closeHistory(editor.state.tr));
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
              editor
                ?.chain()
                .focus()
                .extendMarkRange("link")
                .setLink({ href: link })
                .run();
              setLinkOpen(false);
            }}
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
                editor
                  .chain()
                  .focus()
                  .extendMarkRange("link")
                  .unsetLink()
                  .run();
                setLinkOpen(false);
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
