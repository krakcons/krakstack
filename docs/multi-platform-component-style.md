# Multi-platform component style guide

## File layout

Follow the [multi-platform component file structure in AGENTS.md](../AGENTS.md#multi-platform-components).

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

Preserve existing package entry points for compatibility. A platform file in the repository isn't automatically an npm export or included in a shadcn install. For example, Support's React entry point is available through `@krak-stack/registry/support`, while `support/html.ts` is currently repository-only.

## Registry docs

- Use one platform selector to switch both the live **Preview** and the matching **Usage** example.
- Keep **Installation** separate, with **Package** and **Command** tabs. State which platform entry points each method provides.
- Include **Preview**, **Usage**, and **Installation** in the table of contents wherever they appear. Put **Dependencies** at the bottom, before the footer, and list it last in the table of contents.
