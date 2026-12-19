# Markdown

Run `compileMarkdown` from `@/components/markdown/server` on the server or at build time. It escapes raw HTML, restricts link and image URLs, and extracts fenced code blocks. Pass `codeBlocks` with `document` for Effect UI HTML, or with `html` for React. Both renderers use `CodeBlock` to highlight fences.

The source installers include both the compiler and the selected renderer. Import the renderer from `@/components/markdown/react` or `@/components/markdown/html`. The npm entries contain the renderers, not the compiler.

## Tabs

Use a top-level Effect Markdown `Tabs` container with one `Tab` per panel. Set each tab’s `label` in the opening line and write ordinary Markdown inside. The four-colon outer fence encloses the three-colon panels. Inside a quote, list or another tab group, the panel content is displayed without tabs.

~~~~text
::::Tabs
:::Tab{label="Package"}
```sh
bun add @krak-stack/registry
```
:::

:::Tab{label="Source"}
```sh
bunx shadcn@latest add @krak-stack/markdown-react
```
:::
::::
~~~~

::::Tabs
:::Tab{label="Package"}
```sh
bun add @krak-stack/registry
```
:::

:::Tab{label="Source"}
```sh
bunx shadcn@latest add @krak-stack/markdown-react
```
:::
::::
