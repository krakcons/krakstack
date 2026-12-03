---
slug: markdown
path: /docs/markdown
title: Markdown
description: Compile Markdown on a Bun server and render it with React or Effect UI HTML.
order: 4
locale: en
section: libraries
type: reference
createdAt: "2026-08-27"
updatedAt: "2026-12-02"
---

# Markdown

Run `compileMarkdown` from `@/lib/markdown/server` on a Bun server or at build time. It escapes raw HTML, restricts link and image URLs, and extracts fenced code blocks. Pass its `html` and `codeBlocks` together to `MarkdownContent`, which uses `CodeBlock` to highlight fences. Do not pass untrusted HTML directly to the renderer.

The source installers include both the compiler and the selected renderer. Import the renderer from `@/components/markdown/react` or `@/components/markdown/html`; the older `@/lib/markdown/content` path still works for React. The npm entries contain the renderers, not the Bun compiler.
