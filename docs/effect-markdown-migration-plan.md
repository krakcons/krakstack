# Effect Markdown migration plan

Replace `Bun.markdown` with Effect 4.2.0’s `MarkdownParser` from `effect/ui/html`. Keep the same compiled output for React and Effect UI. This removes Bun from Markdown compilation; changing the production server or build runtime is a separate project.

## Migration steps

1. **Capture current behavior.** Use the existing [Markdown compiler tests](../src/lib/markdown/server.test.ts) and representative English and French docs as the baseline. Record heading IDs (including accented headings and headings with inline code), search text, code-block indexes, installation tabs, and link and image behavior.
2. **Parse once, keep the output contract.** In the [shared compiler](../src/lib/markdown/server.ts), parse the body into an Effect Markdown document and derive HTML, headings, search text, and code blocks from that tree. Preserve `compileMarkdown`’s `{ html, codeBlocks, source }` result, `markdown-code-block` placeholders, and the existing YAML and Schema handling for `tabs` fences. Have the [Docs compiler](../src/services/docs/markdown.server.ts) use the same heading IDs for the table of contents and duplicate-heading checks. Keep the current YAML frontmatter decoder.
3. **Review parser differences before switching.** Inventory diagnostics across handwritten and generated docs. Effect’s lenient parser can recover unsupported syntax as text, including reference links and footnotes; decide whether to rewrite affected content or add targeted compatibility before switching. Preserve the current link and image URL policy and escape raw HTML. Register no Markdown islands unless a separate feature explicitly requires them.
4. **Cut over and verify.** Remove direct `Bun.markdown` calls and replace the remaining Docs-only `Bun.escapeHTML` call with the shared escaping helper. Rebuild the registry and generated docs. Run the compiler and Docs tests, plus a Node smoke test that imports the built compiler and renders a representative document without Bun globals. Verify heading links and interactive code tabs in both renderers, including a production Docs page.

## Done when

- Existing heading links, search text, and code-tab behavior are preserved, or any intentional differences are documented.
- Markdown and Docs compiler entry points work on Node and Bun with no direct Bun APIs.
- Registry and docs builds pass, and both renderers still consume the same compiled format.
