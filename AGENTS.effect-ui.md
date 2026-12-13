# Effect UI HTML

Read alongside [AGENTS.md](AGENTS.md). These rules apply to `effect/ui` and `effect/ui/html` code, not React views. Effect UI HTML apps do not require TanStack Start.

## Components and state

- Use KrakStack's `/html` exports and select `-html` registry items where published (for example, `@krak-stack/data-table-html`). Use EffectCN before reaching for raw `effect/ui/kit` or building an interactive control directly in `effect/ui/html`. Do not import React shadcn primitives into HTML views.
- In `components.json`, configure `registries["@effectcn"]` as `https://www.effectcn.com/r/{name}.json`. Install with a command such as `bunx --bun shadcn@latest add @effectcn/button`. Import from the installed files (typically `src/components/effectcn/`); do not edit them directly.
- Use schema-backed component models and typed messages. Keep views and updates pure: updates describe one-shot work with `Command`, and the component declares ongoing inputs with `Subscription`. Provide platform services through layers rather than accessing browser globals from views.
- Keep local UI state in the component model. Use `Query` for server reads and `Command` for mutations. Invalidate affected queries after successful mutations rather than keeping a second copy of server data in the component model.
- Put service-backed queries, commands, and their layers in `src/services/<name>/client/`. Start with `client/index.ts`; split into `client/api.ts`, `client/queries.ts`, and `client/commands.ts` as needed.

## Routes and hydration

- Define URL patterns and schemas with `Route.make` and compose them with `Route.union`. Share the typed route table between browser navigation and server rendering. Files in `src/routes/` organize page code; filenames do not define URLs.
- For SSR, render with `HtmlServer` and hydrate the same root with `HtmlHydrate` and its server-provided state. Use `BrowserHost.mount` for client-only roots. Keep browser-only services at the browser composition boundary. See the [end-to-end service guide](docs/end-to-end-services.md) for how Docs splits server and browser layers.

## DevTools

- Connect the development browser root to the shared Effect UI DevTools server at `http://127.0.0.1:4774` with `DevTools.layer({ server: "http://127.0.0.1:4774" })`. Reuse the shared server instead of starting another from Vite. If needed, run the standalone `effect-ui-devtools` binary from a version of `@effect/ui-devtools` matching the app's `effect` version.
- Point the OpenCode `effect-ui` MCP entry at `http://127.0.0.1:4774/mcp`. Use `list_sessions` to confirm the app is connected before inspecting entries. Keep dispatch disabled by default, the server loopback-only, and the instrumentation out of production builds. This is separate from the application's `/api/mcp`.
- Keep secrets out of recorded state and messages; use `Schema.Redacted` for sensitive fields that must be represented in schemas. DevTools recording filters are not redaction.

## Testing

- Prefer `HtmlScene` from `effect/ui/html/testing` for focused component interactions. Drive the rendered view and assert visible outcomes, emitted events, or requested commands; supply command and query results directly.
- Use `HtmlPlay` from `effect/ui/html/testing` with `TestHost` from `effect/ui/testing` for mounted flows that exercise child components, commands, or queries. Provide fresh test layers for dependencies.
- Scene and Play run without a browser. They do not verify browser layout, scrolling, or native pointer behavior.
