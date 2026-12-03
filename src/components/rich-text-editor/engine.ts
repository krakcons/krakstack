import { Schema } from "effect";
import type { Editor, JSONContent } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { EditorState } from "@tiptap/pm/state";
import {
  RichTextDocument,
  type RichTextVariable,
} from "@/lib/rich-text/schema";
import type { EditorAction, EditorStatus } from "./index";

export const replacementMeta = "krakstackExternalReplacement";

export const replaceRichText = (editor: Editor, value: JSONContent) => {
  const doc = editor.schema.nodeFromJSON(
    Schema.decodeSync(RichTextDocument)(value),
  );
  doc.check();
  if (!editor.state.doc.eq(doc)) {
    editor.view.updateState(
      EditorState.create({
        schema: editor.schema,
        doc,
        plugins: editor.state.plugins,
      }),
    );
    editor.view.dispatch(editor.state.tr.setMeta(replacementMeta, true));
  }
};

export const refreshMentionLabels = (
  editor: Editor,
  variables: readonly RichTextVariable[],
) => {
  for (const chip of editor.view.dom.querySelectorAll(
    '[data-type="mention"]',
  )) {
    const key = chip.getAttribute("data-id");
    const text = `{{${variables.find((variable) => variable.key === key)?.label ?? key}}}`;
    if (chip.textContent !== text) chip.textContent = text;
  }
};

export const readEditorStatus = (editor: Editor): typeof EditorStatus.Type => ({
  ready: true,
  undo: editor.can().undo(),
  redo: editor.can().redo(),
  bold: editor.isActive("bold"),
  italic: editor.isActive("italic"),
  underline: editor.isActive("underline"),
  block: editor.isActive("bulletList")
    ? "bullet"
    : editor.isActive("orderedList")
      ? "numbered"
      : editor.isActive("heading")
        ? "heading"
        : "paragraph",
  href: editor.getAttributes("link").href ?? null,
});

export const runEditorAction = (
  editor: Editor,
  action: typeof EditorAction.Type,
  variables: readonly RichTextVariable[],
) => {
  if (!editor.isEditable) return;
  if (action._tag === "Insert") {
    const variable = variables.find(({ key }) => key === action.key);
    if (!variable) return;
    editor.view.dispatch(closeHistory(editor.state.tr));
    editor
      .chain()
      .focus()
      .insertContent({
        type: "mention",
        attrs: { id: variable.key, label: variable.label },
      })
      .run();
    editor.view.dispatch(closeHistory(editor.state.tr));
    return;
  }
  const chain = editor.chain().focus();
  if (action._tag === "Link") {
    chain.extendMarkRange("link").setLink({ href: action.href }).run();
    return;
  }
  switch (action.kind) {
    case "bold":
      chain.toggleBold().run();
      break;
    case "italic":
      chain.toggleItalic().run();
      break;
    case "underline":
      chain.toggleUnderline().run();
      break;
    case "undo":
      chain.undo().run();
      break;
    case "redo":
      chain.redo().run();
      break;
    case "bullet":
      chain.toggleBulletList().run();
      break;
    case "numbered":
      chain.toggleOrderedList().run();
      break;
    case "heading":
      chain.clearNodes().setHeading({ level: 2 }).run();
      break;
    case "paragraph":
      chain.clearNodes().setParagraph().run();
      break;
    case "unlink":
      chain.extendMarkRange("link").unsetLink().run();
      break;
  }
};

export const editorContentClass =
  "min-h-40 px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&_h1]:text-2xl [&_h2]:text-xl [&_h3]:text-lg [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_pre]:rounded [&_pre]:bg-muted [&_pre]:p-3";
