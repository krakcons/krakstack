# Runtime-agnostic migration plan

Let registry consumers and site hosts choose their runtime. Verify Node and Bun first. Shared code should use the installed Effect runtime-neutral APIs where available, with explicit platform layers at entry points. Running build tools with Bun is fine as long as the output does not require Bun.

## Registry items that still require Bun

This inventory checks shipped sources, runtime metadata, and local registry dependencies. A Bun install command or an example that explicitly chooses a Bun adapter is not a runtime requirement.

| Registry item | Why it still requires Bun | Todo |
| --- | --- | --- |
| [`markdown`](../src/components/markdown/react/registry-item.json) | Ships the shared compiler, which calls `Bun.markdown`. | Replace the parser and verify the React renderer and registry install on both runtimes. |
| [`markdown-html`](../src/components/markdown/html/registry-item.json) | Ships the same Bun-based compiler. | Verify Effect UI HTML and its code tabs against the replacement compiler on both runtimes. |
| [`docs`](../src/services/docs/components/react/registry-item.json) | Calls `Bun.markdown` for headings and depends on `markdown`. | Derive headings and search text from the shared parser; verify React Docs with both filesystem layers. |
| [`docs-html`](../src/services/docs/components/html/registry-item.json) | Calls `Bun.markdown` for headings and depends on `markdown-html`. | Reuse the same Docs compiler; verify Effect UI HTML Docs SSR and navigation on both runtimes. |
| [`agent`](../src/components/agent/react/registry-item.json) | Imports the shared compiler and depends on `markdown`. This is not declared separately in its runtime metadata. | Verify that agent responses still render, including partial Markdown, on both runtimes. |

## Markdown

- [ ] Capture current behavior with the [compiler tests](../src/lib/markdown/server.test.ts) and representative English and French docs. Cover heading IDs (including accents and inline code), search text, code-block indexes, installation tabs, links, and images.
- [ ] Use Effect 4.2.0’s `MarkdownParser` from `effect/ui/html` in the [shared compiler](../src/lib/markdown/server.ts). Parse each document once and derive HTML, headings, search text, and code blocks from its tree. Preserve the `{ html, codeBlocks, source }` contract, placeholders, and YAML/Schema handling for `tabs` fences.
- [ ] Make the [Docs compiler](../src/services/docs/markdown.server.ts) share heading IDs with the rendered HTML and retain duplicate-heading checks and YAML frontmatter decoding. Replace the site’s remaining `Bun.escapeHTML` call with a runtime-neutral helper.
- [ ] Check lenient-parser diagnostics for all handwritten and generated docs. Decide how to handle unsupported syntax such as reference links and footnotes before switching. Preserve URL filtering and HTML escaping; register no Markdown islands unless explicitly needed.
- [ ] Rebuild Docs and the registry. Run compiler and Docs tests plus production browser checks for anchors and interactive tabs in both renderers. Remove `meta.runtimeDependencies: ["bun"]` from the four manifests that declare it only after the published sources and package exports pass on both runtimes.

## Site deployment

- [ ] Separate shared request handling and static asset logic from [`server.ts`](../server.ts)’s Bun entry point. Keep the existing Bun path; add an explicit Node entry point that supplies the Node HTTP, filesystem, and path layers. Keep adapter selection visible rather than detecting the runtime in shared code.
- [ ] Move [Docs filesystem wiring](../src/services/docs/runtime.server.ts) to the host composition boundary so each deployment provides its own `FileSystem` layer.
- [ ] Test the same production artifact on both runtimes: startup and shutdown, prerendered routes, SSR fallback, Docs/API requests, and preloaded and streamed assets. Verify any native dependency on both runtimes before advertising support.

## Build and release

- [ ] Check that [registry](../packages/registry/build.ts) and [notifications](../packages/notifications/build-admin.ts) bundles do not pull Bun globals or adapters into shared exports. Review server bundle targets after the Markdown cutover. Keep Bun bundling and [source import scanning](../scripts/consumer-primitives.ts) on the build side unless building on Node becomes a separate requirement.
- [ ] Add CI smoke tests that install the affected registry sources and import published package exports on Node and Bun. Check declared runtime requirements and their dependency chains; report explicit platform examples separately from hard dependencies.
- [ ] Document the tested runtime matrix, required host layers, and any remaining runtime-specific entry points. Update registry metadata and Changesets when the corresponding migrations ship.
