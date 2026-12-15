# Runtime-agnostic migration plan

Let registry consumers and site hosts choose their runtime. Verify Node and Bun first. Shared code should use the installed Effect runtime-neutral APIs where available, with explicit platform layers at entry points. Running build tools with Bun is fine as long as the output does not require Bun.

## Registry items affected by the Bun compiler

The shared compiler no longer calls Bun, and the stale Bun declarations have been removed. A Bun install command or an example that explicitly chooses a Bun adapter is not a runtime requirement.

| Registry item | Previous Bun dependency | Remaining verification |
| --- | --- | --- |
| [`markdown`](../src/components/markdown/react/registry-item.json) | Ships the shared compiler, which calls `Bun.markdown`. | Replace the parser and verify the React renderer and registry install on both runtimes. |
| [`markdown-html`](../src/components/markdown/html/registry-item.json) | Ships the same Bun-based compiler. | Verify Effect UI HTML and its code tabs against the replacement compiler on both runtimes. |
| [`docs`](../src/services/docs/components/react/registry-item.json) | Calls `Bun.markdown` for headings and depends on `markdown`. | Derive headings and search text from the shared parser; verify React Docs with both filesystem layers. |
| [`docs-html`](../src/services/docs/components/html/registry-item.json) | Calls `Bun.markdown` for headings and depends on `markdown-html`. | Reuse the same Docs compiler; verify Effect UI HTML Docs SSR and navigation on both runtimes. |
| [`agent`](../src/components/agent/react/registry-item.json) | Imports the shared compiler and depends on `markdown`. This is not declared separately in its runtime metadata. | Verify that agent responses still render, including partial Markdown, on both runtimes. |

## Markdown

- [x] Capture current behavior with the [compiler tests](../src/components/markdown/server.test.ts) and representative English and French docs. Compared heading IDs and titles against Bun for 212 localized pages with no differences.
- [x] Use Effect 4.2.0’s `MarkdownParser` from `effect/ui/html` in the [shared compiler](../src/components/markdown/server.ts). Parse each document once and derive HTML, headings, search text, and code blocks from its tree. Preserve the `{ html, codeBlocks, source }` contract, placeholders, and YAML/Schema handling for `tabs` fences.
- [x] Make the [Docs compiler](../src/services/docs/markdown.server.ts) share heading IDs with the rendered HTML and retain duplicate-heading checks and YAML frontmatter decoding. Replace the site’s remaining `Bun.escapeHTML` call.
- [x] Audit lenient-parser diagnostics: the 397 checked Markdown files under `src` and `public/content` reported raw HTML only, with no reference-link or footnote diagnostics. Unsupported syntax is rendered as escaped text, including destinations the parser rejects. No Markdown islands are registered; links and images the parser accepts still pass through the existing URL filter.
- [x] Remove the stale Bun runtime declarations from `markdown`, `markdown-html`, `docs`, and `docs-html`, along with the unused Runtime section in generated docs.
- [x] Check heading anchors and interactive code tabs in both production Markdown previews. The production Docs navigation suite also covers English and French SSR and client navigation.
- [x] Install all five registry items into fresh React and HTML projects. An SSR bundle of the installed compiler and Docs server ran on Node 24.20 and Bun 1.4.4; the same check loaded the installed Agent service.
- [x] Verify the packed Docs, Agent, and Markdown exports on both runtimes in a clean consumer. The fixture installs the renderer primitives and uses Vite to resolve the consumer's `@/` aliases. Plain Node imports do not resolve those aliases on their own.

## Site deployment

- [x] Share [request handling and static assets](../server.shared.ts) between the explicit [Bun](../server.ts) and [Node](../server.node.ts) hosts.
- [x] Supply filesystem and path services to [Docs](../src/lib/site-runtime.server.ts) at the host boundary. Vite's default server entry supplies its own filesystem and path layers for dev and prerendering.
- [x] Smoke-test the same production build on Node 24.20 and Bun 1.4.4: startup, SSR fallback, the Docs API, preloaded assets and ETags, and streamed assets. Both hosts stopped on SIGTERM, and all eight production Docs browser tests passed on each host. The [production smoke workflow](../.github/workflows/production-smoke.yml) builds once and runs both hosts.
- [x] Verify that both hosts serve the generated `/fr/docs/index.html` at `/fr/docs` in a prerender-enabled build.
- Optional native dependencies are outside this runtime support claim. Verify them separately before advertising support.

## Build and release

- [x] Audit the built registry and notifications bundles for Bun globals and adapters. The [registry builder](../packages/registry/build.ts) uses a Node target for server-only bundles; Bun bundling and [source import scanning](../scripts/consumer-primitives.ts) remain build tools.
- [x] Run the [clean-consumer smoke test](../e2e/registry-runtime-smoke.ts) in CI against both Node and Bun, using a local registry and an npm tarball.
- [x] Document the tested runtime matrix and host entry points. The [registry changelog](../packages/registry/CHANGELOG.md) records the source import changes and removal of the Bun requirement.
