---
"@krak-stack/registry": patch
---

Render Markdown directly with Effect UI, removing the `parse5` dependency. Pass `document` and `codeBlocks` from `compileMarkdown` to the Effect UI `MarkdownContent`. React continues to use `html` and `codeBlocks`.

Use `::::Tabs` with `:::Tab{label="…"}` panels to author tabs with ordinary Markdown in both renderers. Existing YAML `tabs` fences still work.
