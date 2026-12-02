---
slug: markdown
path: /docs/markdown
title: Markdown
description: Compile Markdown on a Bun server and display the result with React.
order: 4
locale: en
section: libraries
type: reference
createdAt: "2026-08-27"
updatedAt: "2026-12-02"
---

# Markdown

Run `compileMarkdown` from `@/lib/markdown/server` on a Bun server or at build time. It escapes raw HTML, restricts link and image URLs, and extracts fenced code blocks. Pass its `html` and `codeBlocks` together to `MarkdownContent`, which uses `CodeBlock` to highlight fences. Do not pass untrusted HTML directly to the renderer.

The source installer includes both the compiler and the renderer. Import the renderer from `@/components/markdown/react`; the older `@/lib/markdown/content` path still works. The npm React entry contains the renderer, not the Bun compiler.
