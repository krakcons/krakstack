---
slug: rich-text-editor
path: /docs/rich-text-editor
title: Rich Text Editor
description: Tiptap-powered inline formatting, safe links and variable chips.
order: 4
locale: en
section: components
type: reference
createdAt: "2026-11-16"
updatedAt: "2026-12-02"
---

# Rich Text Editor

Write directly in the document. Select words to format them, add links, or insert variables. Paragraphs, headings, native lists and nested lists share the same Tiptap editing surface.

The component uses the MIT-licensed Tiptap editor and its standard StarterKit with KrakStack styling. `value` and `onChange` use **native Tiptap `JSONContent`**, exactly the format returned by `editor.getJSON()`. There is no KrakStack document envelope, `version`, `blocks`, or custom block grammar. No paid extensions or hosted services are required.

Model and schema helpers are available from `@krak-stack/registry/rich-text/model` and `@krak-stack/registry/rich-text/schema`.

## Interface

In Effect UI HTML, handle `onEmit.Changed` and pass the new `value` back to the editor. `contentStyle`, custom `extensions`, `onReady`, and the static `RichTextContent` helper remain React APIs.

| Prop                 | Purpose                                                        |
| -------------------- | -------------------------------------------------------------- |
| `value`, `onChange`  | Controlled native Tiptap `JSONContent`; update immediately     |
| `label`              | Accessible name of the editing surface                         |
| `variables`          | Allowed keys, translated labels, value types and sample values |
| `disabled`           | Read-only editing surface and disabled toolbar                 |
| `locale`, `messages` | Provider locale, English/French defaults and label overrides   |
| `className`          | Outer editor styling                                           |
| `contentStyle`       | Editing-surface styles, separate from the toolbar's app theme  |
| `maxLength`          | Maximum serialized text length, including variable tokens      |
| `extensions`         | Optional replacement Tiptap extension set                      |
| `onReady`            | Receives the underlying Tiptap editor instance                 |

`RichTextDocument` from `schema.ts` validates Tiptap JSON without translating it into another format. `richTextFromString` and `emptyRichText` create native Tiptap documents. `richTextPlainText(value, values)` uses Tiptap's serializer with resolved variable values or readable `{{key}}` tokens. `RichTextContent` uses Tiptap's static React renderer.

## Compatibility

The old `{ version: 1, blocks: [...] }` format is no longer accepted by this component. Existing stored content must be converted before adopting this API; it is never silently rewritten. There is no automatic migration framework. Frozen old-format support exists only inside the deprecated canvas Email Editor. New integrations should persist native Tiptap JSON directly.

## Editing behavior

Variables use Tiptap's official Mention extension: `{ type: "mention", attrs: { id: "firstName", label: "First name" } }`. They are atomic, non-editable chips. Bold, italic and underline apply to the selection or subsequent typing. Links accept HTTPS and mailto destinations.

Undo/redo uses Tiptap's local history with a depth of 100 grouped editing events. Use the toolbar or Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z. Controlled value echoes preserve history; external document replacements reset it. The host owns saving, unsaved changes, collaboration and conflict resolution.

Tiptap handles clipboard parsing, selection, composition, lists, keyboard shortcuts and history. Rich clipboard content is limited by the installed extensions. No custom DOM editing or JSON conversion layer runs between the editor and the host.

## Accessibility and safety

The editing surface is a labelled multiline textbox. Toolbar buttons have localized accessible names and never submit forms. The component does not execute user expressions or retain arbitrary DOM attributes. No `execCommand` is used. Editor initialization is deferred until the client mounts for SSR compatibility.

The [Email Composer](/en/docs/email-composer) reuses this writing surface with React Email's extensions and email-ready HTML/plain-text export. The older [canvas Email Editor](/en/docs/email-editor) is deprecated.
