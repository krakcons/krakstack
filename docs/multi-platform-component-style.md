# Multi-platform component style guide

Use Effect 4.2's `effect/ui`, `effect/ui/html`, and `effect/ui/kit` exports for shared behavior and web primitives. The kit is headless: it supplies interaction and accessibility behavior, while KrakStack owns the markup and styling. React and Effect UI HTML can share a model without sharing a renderer. Native uses the separate `@effect/ui-native` package where supported.

## File layout

Keep each component in one directory under `src/components/`. Add only the files it needs:

| File | What belongs there |
| --- | --- |
| `index.ts` | Shared props and types, model, messages and update logic, localized defaults and override resolution |
| `schema.ts` | Effect schemas for inputs, form state, or request payloads that need validation or reuse outside the view |
| `react.tsx` | React markup, native DOM controls, and React-specific event wiring |
| `html.ts` | Effect UI HTML markup and event wiring, using Kit parts where they fit |
| `native.ts` | Native markup, event wiring, and native styles |
| `styles.css` | Plain CSS defaults shared by the two web views |

`Field` is a small presentation component and has no form model of its own. [Support](../src/components/support/index.ts) is the reference for a stateful component: both web views use the same Effect UI model, and the React adapter connects that model to JSX. Keep delivery host-owned and pass it in through the existing submit callback or command layer.

## Forms and validation

- Let `Field` render the label, optional description, and inline error. The React view uses native controls; the HTML view wraps Kit's `Field`. Both associate the error with the control and mark it `aria-invalid`.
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

Preserve existing package entry points for compatibility. Button, Field, and Dialog expose `/react` and `/html` package entry points; Button also exposes `/native`. Support's React entry point remains `@krak-stack/registry/support`, while `support/html.ts` is currently repository-only. A platform file in the repository isn't automatically an npm export or included in a shadcn install.

## Web styles

Keep one plain `styles.css` in each component directory and import it from both `react.tsx` and `html.ts`. Put layout, typography, variants, and states such as focus, disabled, and invalid in namespaced CSS rules. Use theme variables with fallback values so the component works without an app theme.

Put defaults in `@layer components`, below Tailwind's `utilities` layer. Append the caller's `className` to the default class rather than replacing it. CSS layer order lets Tailwind utilities override the defaults; it doesn't depend on the order of the class names. Tailwind is optional, and the component stylesheet needs no CSS Modules, `cn`, `cva`, or `@apply`. Avoid inline defaults for properties callers should be able to override. Explicit `style` overrides still take precedence on components that support them.

| Component | Where `className` goes | Package stylesheet |
| --- | --- | --- |
| Button | Button element | `@krak-stack/registry/button/styles.css` |
| Field | Input or textarea | `@krak-stack/registry/field/styles.css` |
| Dialog | Dialog popup | `@krak-stack/registry/dialog/styles.css` |
| Support | Form container, page section, or dialog popup, depending on the view | `@krak-stack/registry/support/styles.css` |

For example, `className="rounded-full px-6"` changes Button's radius and padding without removing its keyboard focus or disabled styles:

```tsx
<Button className="rounded-full px-6">Save</Button>
```

```ts
Button(h, { className: "rounded-full px-6" }).children("Save")
```

Without Tailwind, pass a class from your own stylesheet instead. Load the component's stylesheet via the package path above for npm installs; registry source installs include the local stylesheet imported by the renderer. The shared [theme](../src/lib/theme.ts) exposes `themeCss` for web theme variables and `getTheme` for concrete light or dark tokens. Native views use those tokens in native style objects and never import the web stylesheet.

## Registry docs

- Use one platform selector to switch both the live **Preview** and the matching **Usage** example.
- Preview the real component and its meaningful states. Field shows an invalid email and a textarea with help text; Support's React preview uses the public dialog with a demo submit callback.
- Keep **Installation** separate, with **Package** and **Command** tabs. State which platform entry points each method provides.
- Include **Preview**, **Usage**, and **Installation** in the table of contents wherever they appear. Put **Dependencies** at the bottom, before the footer, and list it last in the table of contents.
