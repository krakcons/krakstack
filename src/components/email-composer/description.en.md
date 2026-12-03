---
slug: email-composer
path: /docs/email-composer
title: Email Composer
description: A document-style email editor powered by Tiptap and React Email, without a drag-and-drop canvas.
order: 4
locale: en
section: components
type: reference
createdAt: "2026-12-01"
updatedAt: "2026-12-02"
---

# Email Composer

Write your email as a document, not as a collection of movable parts. Email Composer reuses KrakStack's [Rich Text Editor](/en/docs/rich-text-editor) toolbar and writing surface with **`@react-email/editor`** extensions and its official `composeReactEmail` exporter.

This is the recommended replacement for the deprecated [canvas Email Editor](/en/docs/email-editor). It uses React Email's documented lower-level setup, rather than its default English-only menus, so KrakStack can provide English/French controls.

## Content and export

`value` and `onChange` use native Tiptap `JSONContent`. Save the document directly; there is no KrakStack version envelope, email element array, custom renderer, or automatic migration framework.

React Email supplies the email-compatible nodes and marks. HTML and plain-text previews update automatically as you write, including on initial load. There is no export button. Preview failures are shown without discarding the document, and outdated asynchronous results are ignored.

For custom flows, `exportEmail({ editor })` from `@krak-stack/registry/email-composer/core` is a typed Effect boundary around `composeReactEmail`. `emailComposerExtensions` is the matching upstream extension set.

## Interface

The editor supports `value`, `onChange`, `label`, `variables`, `disabled`, `locale`, `messages`, `className`, `contentStyle`, and `maxLength` from Rich Text Editor. `previewMessages` overrides the localized `preview`, `text`, and `error` labels.

Variables use the official Tiptap Mention node. Live previews render each variable's `sample` as escaped text, without changing the saved document. The core `emailComposerExtensions` export literal `{{key}}` tokens for delivery templates; `createEmailComposerExtensions(resolveVariable)` accepts a text resolver for custom rendering. The host owns real recipient values, subject and preview headers, image hosting, persistence, and delivery. Do not treat the exported content as an executable template.

React Email's plain-text serializer uppercases headings. The HTML preview preserves their formatting and original case.

Columns and drag handles are not part of this UI. Formatting, links, headings, and lists happen directly in the document.

## Existing canvas documents

The deprecated editor's `{ version: 1, elements: [...] }` documents are not accepted here and are never silently converted. Keep existing integrations on the deprecated editor until you deliberately convert or recreate their content. New integrations should use this component and native Tiptap JSON.
