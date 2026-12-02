# Multi-platform component style guide

For rollout order and release checks, see the [component migration plan](./component-migration-plan.md).

**Share behavior, not the exact look.** Use shadcn/ui for React primitives and [effectcn](https://effectcn.com/) for Effect UI HTML primitives. Each renderer should look at home in the consumer's app. Spacing, sizing, focus rings, and error styling can differ; labels, validation, and submission behavior should work consistently.

Both renderers use Tailwind and the app's CSS theme. The effectcn sources in `src/components/effectcn/` use the Effect 4.2 `effect/ui`, `effect/ui/html`, and `effect/ui/kit` imports. Don't install the old preview packages. Once the upstream registry ships compatible sources, use those for new primitives and drop local compatibility copies as they are refreshed.

## File layout

Keep each component in one directory under `src/components/`. Add only the files it needs:

| File | What belongs there |
| --- | --- |
| `index.ts` | Shared props and types, model, messages and update logic, localized defaults and override resolution |
| `schema.ts` | Effect schemas for inputs, form state, or request payloads that need validation or reuse outside the view |
| `react.tsx` | React markup, native DOM controls, and React-specific event wiring |
| `html.ts` | Effect UI HTML markup and event wiring, using Kit parts where they fit |
| `classes.ts` | Optional feature layout classes that both web views use internally |

[Support](../src/components/support/index.ts) is the reference for a stateful component: both web views use the same Effect UI model, and the React adapter connects that model to JSX. Keep delivery host-owned and pass it in through the existing submit callback or command layer.

## Forms and validation

- Compose the upstream field parts around the control. In React, pair shadcn's `FieldError` with `aria-describedby` and `aria-invalid` on the control. In HTML, Kit's `Field` handles that wiring and effectcn styles the parts.
- Keep validation in Effect Schema. Support validates on submit, maps schema issues to individual fields, and keeps attachment errors and delivery failures separate. Its web forms use `noValidate` so the browser doesn't block submission with a native validation popup. `Validation.make` isn't required for this submit-only flow.
- Keep reusable validation independent of React, Effect UI renderers, and styling. Support's [multipart handler](../src/components/support/multipart.ts) reuses the [validation schemas](../src/components/support/schema.ts). Redact sensitive submitted values before sending them as Effect UI messages or command arguments.
- Keep built-in English and French copy in shared `defaultMessages`, and accept caller overrides as `messages`. Resolve the copy once per view. Follow Support's precedence: exact locale, base language, then the built-in language defaults, with English for unsupported languages.

## Exports and imports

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

Use upstream Button, Dialog, and Field rather than KrakStack wrappers. Support's React entry point is `@krak-stack/registry/support`, while `support/html.ts` is currently repository-only. The registry does not expose a separate theme or Native Button.

## Web styles

Start with each primitive library's defaults. Don't add KrakStack wrappers or shared class presets just to make shadcn and effectcn look identical. Consumers should not have to import styling helpers or undo our overrides to fit their app.

Use Tailwind utilities and semantic theme classes such as `bg-popover`, `border-input`, and `text-muted-foreground` for feature layout. Share class strings internally when they describe the same layout, as in [`support/classes.ts`](../src/components/support/classes.ts), not to force identical primitive styles. Support's optional `className` still targets its form container, page section, or dialog popup, depending on the view.

Define the usual shadcn light and dark CSS variables in the app's Tailwind entry sheet and map them to semantic utilities with `@theme inline`. Use one app theme for both renderers; no JavaScript theme module or Native palette is needed. For packaged React views, import `@krak-stack/registry/tailwind.css` so Tailwind scans the package. Source installs are scanned as part of the app.

Use inline Lucide SVG for KrakStack-owned web icons: `<Check size={16} aria-hidden="true" />` from `lucide-react` in React and `Check(h, { size: 16 })` from `@/lib/lucide-effect` in Effect UI HTML. Add named Effect icon exports as needed; reuse them rather than copying paths. Icons inherit the text color by default and don't need class overrides. Hide decorative SVGs from assistive technology and label icon-only controls on the control itself. Leave upstream primitive defaults unchanged.

## Registry docs

- Use one platform selector to switch both the live **Preview** and the matching **Usage** example.
- Preview the real component in each renderer with its own styles. Support's React preview uses the public dialog with a demo submit callback. Verify equivalent keyboard behavior and inline errors, not pixel parity.
- Keep **Installation** separate, with **Package** and **Command** tabs. State which platform entry points each method provides.
- Include **Preview**, **Usage**, and **Installation** in the table of contents wherever they appear. Put **Dependencies** at the bottom, before the footer, and list it last in the table of contents.
