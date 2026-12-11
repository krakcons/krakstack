# React

Read alongside [AGENTS.md](AGENTS.md). These rules apply to React code.

## Components and state

- Use KrakStack's `/react` exports. Prefer shadcn/ui for interactive primitives before wrapping a lower-level library or writing a custom control.
- Install primitives with commands such as `bunx --bun shadcn@latest add button`. Bare names resolve to the shadcn React registry. Import the installed primitives from `src/components/ui/`; do not edit registry-managed files directly.
- Put shared React hooks in `src/hooks/`. Keep component-only state local and read or update shared Effect Atom state through `@effect/atom-react` hooks such as `useAtomValue` and `useAtomSet`. Do not mirror query results in React state.
- Put reusable service forms and tables in `src/services/<name>/client/` (for example, `form.tsx` and `table.tsx`). Before implementing or substantially refactoring them, read `src/agent-examples/service/form.tsx` or `src/agent-examples/service/table.tsx` in the KrakStack reference and the nearest local implementation.

## TanStack Start and Router

- This site uses TanStack Start and TanStack Router. In TanStack Start apps, follow the router's file naming conventions in `src/routes/`. Let the router generate `src/routeTree.gen.ts`; do not edit it by hand.
