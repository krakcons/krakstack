# React

Read alongside [AGENTS.md](AGENTS.md). These rules apply to React code.

## Components and state

- Use KrakStack's `/react` exports and `-react` source registry items (for example, `@krak-stack/data-table-react`). Prefer shadcn/ui for interactive primitives before wrapping a lower-level library or writing a custom control.
- Install primitives with commands such as `bunx --bun shadcn@latest add button`. Bare names resolve to the shadcn React registry. Import the installed primitives from `src/components/ui/`; do not edit registry-managed files directly.
- Put shared React hooks in `src/hooks/`. Keep component-only state local and read or update shared Effect Atom state through `@effect/atom-react` hooks such as `useAtomValue` and `useAtomSet`. Do not mirror query results in React state.
- Put reusable service forms and tables in `src/services/<name>/client/components/`, or `client/react/components/` when the service has separate renderer integrations.

## Client atoms and mutations

- Define server queries and mutations in `client/atom.ts` (or `client/react/atom.ts` in a renderer-scoped service) using Effect Atom. Adapt the renderer example to the application’s `AtomHttpApi` client.
- Wrap a query with `Atom.optimistic(queryAtom)` when previous successful or provisional data should remain visible during refresh.
- Use `Atom.optimisticFn(...)` for create, update, and delete operations when the client can predict the result safely. It applies an optimistic update and rolls it back on failure. In this case, wire forms to the optimistic mutation rather than directly to `{Project}ApiClient.mutation(...)`.
- Use a plain mutation when the client cannot safely predict the result, such as for imports, generated results, complex server transformations, or destructive operations with unknown side effects.
- Invalidate affected queries after a successful mutation to reconcile with authoritative server data. Keep invalidation policy beside the mutation definition rather than repeating it in form submit handlers when practical.
- For paginated, filtered, sorted, or localized queries, do not guess which cached results a mutation affects. Scope optimistic updates to an explicit query instance, or use a canonical entity store when updates must appear across every query.

## TanStack Start and Router

- The registry site uses Effect UI routing. In consuming TanStack Start apps, follow the router's file naming conventions in `src/routes/` and let the router generate `src/routeTree.gen.ts`.

## Testing

- Use Playwright selectively for critical React journeys that need a real browser or frontend-to-API integration. Keep browser specs in `e2e/*.spec.ts` and lower-level edge cases in Vitest.
- Run focused browser specs for final validation with `bun run test:e2e -- e2e/<name>.spec.ts` or `bun run test:e2e -- --grep "<test name>"`. Reserve the full suite for broad changes, insufficient focused coverage, or explicit requests.
- Diagnose failures with traces or screenshots. Do not weaken assertions, add arbitrary sleeps, or increase timeouts without investigating.

## Renderer examples

Look under `src/agent-examples/services/example/client/react/` in the `krakstack` project reference first. Use the GitHub links if the reference is unavailable.

| Task         | KrakStack example |
| ------------ | ----------------- |
| Client atoms | [`atom.ts`](https://github.com/krakcons/krakstack/blob/main/src/agent-examples/services/example/client/react/atom.ts) |
| Service form | [`components/form.tsx`](https://github.com/krakcons/krakstack/blob/main/src/agent-examples/services/example/client/react/components/form.tsx) |
| Service table | [`components/table.tsx`](https://github.com/krakcons/krakstack/blob/main/src/agent-examples/services/example/client/react/components/table.tsx) |
