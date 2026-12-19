# Multi-platform component style guide

For rollout order and release checks, see the [component migration plan](./component-migration-plan.md).

**Share behavior, not the exact look.** Use shadcn/ui for React primitives and [Effect-TS/effectcn](https://github.com/Effect-TS/effectcn) for Effect UI HTML primitives. Each renderer should look at home in the consumer's app. Spacing, sizing, focus rings, and error styling can differ; labels, validation, and submission behavior should work consistently.

Both renderers use Tailwind and the app's CSS theme. Use the consumer's `@/components/ui` and `@/components/effectcn` modules. Do not bundle, re-export, or install those primitives through KrakStack. The site keeps its own effectcn implementations for previews and type checking; they use Effect 4.2 `effect/ui`, `effect/ui/html`, and `effect/ui/kit` imports. Don't install the old preview packages.

When upstream effectcn ships compatible sources, use them for new primitives and replace local compatibility copies as they are refreshed.

Registry generation lists **App-provided registry primitives** for the selected
renderer, including ones needed by its KrakStack dependencies. Package-only
component pages use the same list. These are informational requirements, not
`registryDependencies` that the installer copies into the app.

## File layout

Keep each standalone component in one directory under `src/components/`. Put
service-backed components under `src/services/<service>/client/components/`.
Add only the files each component needs:

| File                                  | What belongs there                                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `index.ts`                            | Shared model options and behaviours, and localized defaults and override resolution                            |
| `schema.ts`                           | Shared Effect schemas for component props, inputs, form state, and request payloads, plus their inferred types |
| `react/index.tsx` or `react/index.ts` | React view and event wiring; use `.ts` when there is no JSX                                                    |
| `html/index.ts`                       | Effect UI HTML markup and event wiring, using Kit parts where they fit                                         |
| `react/`, `html/`                     | Platform-specific preview, usage snippet, and shadcn item manifest                                             |
| `classes.ts`                          | Optional feature layout classes that both web views use internally                                             |
| `index.test.ts`                       | Shared model tests without renderer imports                                                                    |
| `react.test.tsx`, `html.test.ts`      | Renderer-specific tests, when needed                                                                           |

Start a React-only feature with `react/index.tsx` (or `react/index.ts`), `react/preview.tsx`, and `react/usage.tsx`. Keep its existing state and behaviour. Add a shared `index.ts` model and HTML files only when a second renderer needs them. The docs keep the Platform tab list visible, with React as the only tab.

Use the same layout under `packages/<package>/src/components/` for package-owned
features. Put previews and usage snippets in the platform directories, and keep
localized descriptions at the feature root. Package-only features have no shadcn item; document their npm import and
install command instead. For example, Notifications exposes
`@krak-stack/notifications/admin/contacts/react`.

## Shared props

For every multi-platform component, stateful or not, define common props once as an Effect Schema in `schema.ts`. Export the inferred type with `export type ExampleProps = typeof ExamplePropsSchema.Type`. Effect UI HTML uses the schema directly; React imports the inferred type with `import type`. Don't maintain a second declaration of the common props in either renderer.

Extend or adapt the shared contract at the renderer boundary for platform-specific needs, such as React callbacks or an HTML slot. Preserve existing public prop names and optionality when migrating. Include `schema.ts` and its dependencies in both source install items. [Loading](../src/components/loading/schema.ts) is the reference implementation.

## Shared models

Use this pattern from the start for every new or ported multi-platform component with local state. Define one Effect UI model in `index.ts` and export two camelCase values named after the component:

- `{component}Options` declares the component name, props schema imported from `schema.ts`, model and message schemas, and any queries or emitted events.
- `{component}Behaviours` contains `init`, `update`, and any subscriptions. Define transitions with `Component.define(exampleOptions).update(...)`. Don't put state transitions in the renderer files.

Both renderers use the same options, behaviours, and service layers. React renders JSX; Effect UI HTML supplies a `view` callback. For example, a members table can declare its `members` query and refresh behaviour once:

```tsx
// react/index.tsx
import { React } from "@krak-stack/registry/effect-ui-adapter/react";

const MembersTableModel = React.component(membersTableOptions)
  .make(membersTableBehaviours)
  .pipe(Component.provide(membersTableLayers));

export const MembersTable = (props: MembersTableProps) => {
  const h = React.useView(MembersTableModel, props);
  return <MembersGrid result={h.queries?.members ?? AsyncResult.initial()} />;
};
```

```ts
// html/index.ts
import { Html } from "effect/ui/html";

export const MembersTable = Html.component(membersTableOptions)
  .make({
    ...membersTableBehaviours,
    view: (h) => renderMembersGrid(h, h.queries.members),
  })
  .pipe(Component.provide(membersTableLayers));
```

`React.component` sets up query snapshots internally; no view callback or extra binding is needed. In React, `h.queries` is `undefined` until the Effect UI root renders, including on the server. Treat that as the initial query state rather than an empty result. Keep query data out of model state unless a transition needs to retain or transform it.

Resolve tenant or user scope before passing props to the shared definition. Key scoped React views by identity and use `dropPrevious` when a query must not retain data across argument changes. React and HTML share the definition, not the mounted instance or cache. Keep cross-root refresh explicit. Follow [AsyncActionButton](../src/components/async-action-button/index.ts) for shared state and commands.

Controlled values stay host-owned. [Pagination](../src/components/pagination/index.ts) shares navigation rules, but the host owns the page and page size. React calls the host callbacks directly; HTML uses the options/behaviours pair to manage its Effect UI Select popup and emit change requests. Don't add a local copy of controlled values or a React model for state already managed by its primitive. Stateless components such as [Loading](../src/components/loading/schema.ts) share props and rendering rules without a state machine.

Keep markup and event wiring in the renderer files. Import the upstream primitives and wire them up rather than implementing their keyboard, focus, or popup behavior again. Keep side effects such as sending a support request or deleting a workspace host-owned, supplied through a callback or command layer.

## Forms and validation

Render reusable forms inline. The caller owns any dialog, including its title,
description, focus, and dismissal. Use the same form in a settings page and
inside a dialog; do not add a presentation toggle to the form. When a form
acts on the signed-in user or active organization, default to the relevant
provider instead of requiring the caller to repeat that scope. The server
still authorizes each request.

Set the app locale once with `KrakstackProvider`. Import it from `@krak-stack/registry/krakstack-provider/react` for React or `@krak-stack/registry/krakstack-provider/html` for Effect UI HTML. In an HTML view, wrap descendants with `KrakstackProvider(h, { props: { locale, locales }, view: () => content })`. The HTML provider uses Effect UI shared reads, not React context. Support and DangerConfirmation use an explicit `locale` first, then the nearest provider, then English. Support also accepts a complete `messages` object when the caller wants to bypass locale-based copy.

- Compose the upstream field parts around the control. In React, pair shadcn's `FieldError` with `aria-describedby` and `aria-invalid` on the control. In HTML, Kit's `Field` handles that wiring and effectcn styles the parts.
- Keep validation in Effect Schema. Support validates on submit, maps schema issues to individual fields, and keeps attachment errors and delivery failures separate. Its web forms use `noValidate` so the browser doesn't block submission with a native validation popup. `Validation.make` isn't required for this submit-only flow.
- Keep reusable validation independent of React, Effect UI renderers, and styling. Support's [multipart handler](../src/components/support/multipart.ts) reuses the [validation schemas](../src/components/support/schema.ts). Redact sensitive submitted values before sending them as Effect UI messages or command arguments.
- Keep built-in English and French copy in shared `defaultMessages`, and accept caller overrides as `messages`. Resolve the copy once per view. Follow Support's precedence: exact locale, base language, then the built-in language defaults, with English for unsupported languages.

## Exports and imports

Name standalone controls `NameInput`, validation and submission workflows
`NameForm`, and collections with row actions `NameTable`. Prefix a scope only
when it distinguishes the component: `AdminUsersTable` and
`OrganizationProfileForm` are scope-specific; `ApiKeysTable` and `ApiKeyForm`
work with both personal and organization targets. Match the component name in
the kebab-case directory (`organization-profile-form/{react,html}`).

Name compositions after their role. `UserButton` and `OrganizationSwitcher`
open workflows; an internal `ApiKeyManagementPanel` arranges a table, a form,
and confirmations. The host owns navigation and row-action routing. The form
owns its draft and validation, and its command refreshes the affected queries.

Export the same component name from both platform modules. The import path selects the renderer; don't add `Html` or `React` to the component's public name or combine the renderers in one entry point.

```ts
// React
import { SupportDialog } from "@/components/support/react";
```

```ts
// Effect UI HTML
import { SupportDialog } from "@/components/support/html";
```

When a file needs both, alias them at the import site:

```ts
import { SupportDialog as ReactSupportDialog } from "@/components/support/react";
import { SupportDialog as HtmlSupportDialog } from "@/components/support/html";
```

Use upstream Button, Dialog, and Field rather than KrakStack wrappers. The npm build discovers `src/components/<name>/react/index.tsx` (or `react/index.ts`) and `html/index.ts` automatically and exposes them as `@krak-stack/registry/<name>/react` and `/html`. Source installs use separate registry items so each renderer can declare its own dependencies. The registry does not expose a separate theme or Native Button.

## Web styles

Start with each primitive library's defaults. Don't add KrakStack wrappers or shared class presets just to make shadcn and effectcn look identical. Consumers should not have to import styling helpers or undo our overrides to fit their app.

Use Tailwind utilities and semantic theme classes such as `bg-popover`, `border-input`, and `text-muted-foreground` for feature layout. When both views use the same classes for a feature or layout slot, define them once in the component's `classes.ts` and import them in both views. For example, [`pagination/classes.ts`](../src/components/pagination/classes.ts) holds the default and compact layouts. Keep renderer-specific styles and incidental utilities such as `sr-only` in the view. List `classes.ts` in both source install items with the same target path.

Expose shared slots through an optional, typed `classes` prop in `schema.ts`. An entry replaces that slot's shared default; omit it to keep the default, or pass `""` to remove it. Existing `className` and `classNames` props still work. For example, pass `classes={{ summary: "text-xs" }}` to React Pagination, or `classes: { summary: "text-xs" }` inside the HTML component's `props`.

Define the usual shadcn light and dark CSS variables in the app's Tailwind entry sheet and map them to semantic utilities with `@theme inline`. Use one app theme for both renderers; no JavaScript theme module or Native palette is needed. For packaged React views, import `@krak-stack/registry/tailwind.css` so Tailwind scans the package. Source installs are scanned as part of the app.

Use inline Lucide SVG for KrakStack-owned web icons: `<Check size={16} aria-hidden="true" />` from `lucide-react` in React and `Check(h, { size: 16 })` from `@krak-stack/registry/lucide-effect` in Effect UI HTML. Use the public package export in site-only previews and usage examples. It exposes the full catalog, and `bun run dev` builds it from the workspace before starting Vite. Rerun `bun run registry:package:build` after changing the package while Vite is running.

Registry component source imports its named renderers from `@/lib/lucide-effect` so shadcn source installs remain self-contained. Add named Effect icon exports there as needed; reuse them rather than copying paths. Icons inherit the text color by default and don't need class overrides. Hide decorative SVGs from assistive technology and label icon-only controls on the control itself. Leave upstream primitive defaults unchanged.

## Registry docs

Keep a standard [shadcn item manifest](https://ui.shadcn.com/schema/registry-item.json) for each installable item. Put React and HTML manifests alongside their renderer in `react/registry-item.json` and `html/registry-item.json`; shared items use `registry-item.json` in the feature directory. List each manifest path in `registry.catalog.json` in display order. Declare install files, targets, and dependencies explicitly; source paths are relative to the repository root and need not match install targets. Existing flat renderer targets still install as `react.tsx` or `html.ts`. Do not edit the generated root manifest. Run `bun run registry:build` after changes, or `bun run registry:generate --check` to verify the root manifest is current.

- Put live demos in `react/preview.tsx` and `html/preview.ts`. Each exports a runnable `Preview`. The docs build records the discovered preview paths, and the shared docs host loads the demos from those paths. HTML previews must be self-contained.
- Write the snippets in `react/usage.tsx` and `html/usage.ts`. The docs display these files as raw source in Usage, separately from the live demos. The shared build-time loader still accepts flat example filenames from existing consumers.
- Keep component prose beside the renderers in plain Markdown files named `description.en.md` and `description.fr.md`. Put localized title and description, section, and order in the canonical `registry-item.json` under `meta`; the registry item name supplies the page slug by default. Leave descriptions, previews, and usage files out of npm exports and source installs.
- Use `writeDocsItems` for the **Preview → Installation → Usage → Description → Dependencies** sequence. Each live preview is referenced by a key in its platform tab; the host supplies the registered module. Installation has separate Package and Command tabs.
- Show how to compose the component in the selected platform: JSX in React and `ComponentName(h, { props })` inside an Effect UI HTML view. Include any required command layer, but leave `BrowserHost` setup to app-level guides.
- The platform’s Markdown panel includes its npm subpath, usage snippet, and shadcn command. Services and libraries can use package and source tabs instead.
- Source install commands end in `-react` or `-html`, matching the npm renderer subpath. Use the base name in manifests under `react/`; the registry build publishes the `-react` item and keeps the base name as a compatibility alias. Shared, renderer-independent items keep their existing names.
- Let Markdown headings supply the table of contents. Keep the shared **Dependencies** section at the end.

### Preview parity

Use the docs preview panel as the outer frame. Avoid borders and shadows on extra demo wrappers; keep borders that belong to the component being demonstrated.

Render forms directly in previews. Use a launch control only when the
component being documented is itself a dialog or a workflow launcher.

React and Effect UI HTML previews must match one-to-one: show the same examples in the same order, with equivalent localized labels, values, icons and their placement, semantic variants, and states. Compare interactions and feedback too, including keyboard behavior and inline errors where relevant. Render the real component in both previews. Native primitive styling can differ; don't override it just to match pixels.

Default to a shared, ordered array of examples in `index.preview.ts`. Give each example a stable `key` and a `props` object. Describe icons or other renderer-specific content with a neutral identifier, such as `icon: "mail"`. Have both preview files map the same array and adapt only what their renderer needs, such as resolving the icon, redacting a value, or using the correct install command. Build the array in a function if labels depend on the active locale. [CopyValue's preview fixture](../src/components/copy-value/index.preview.ts) shows this pattern.

For demos that need custom composition or behavior, share the inputs and scenarios rather than forcing everything into a props array. Keep the separate `Preview` exports; the docs host does not need a new API.
