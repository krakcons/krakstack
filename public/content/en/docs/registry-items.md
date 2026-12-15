---
title: Registry Items
description: Generate Docs pages from item descriptions, usage examples, previews, and install metadata.
section: services
order: 10003
createdAt: 2026-12-14
---

# Registry Items

Use `@krak-stack/registry/docs/registry` in your Bun build script. It generates pages that `Docs.layer({ contentDir })` serves alongside handwritten Markdown. Production does not need the item source directories.

## Generate pages

For npm-only components, point `itemsDir` at your feature folders and set `packageName`. For example, KrakStack Auth can generate pages for its SDK:

```ts
import { NodeRuntime, NodeServices } from "@effect/platform-node";
import { Effect } from "effect";
import {
  loadDocsItems,
  writeDocsItems,
} from "@krak-stack/registry/docs/registry";

NodeRuntime.runMain(
  Effect.gen(function* () {
    const pages = yield* loadDocsItems({
      itemsDir: "packages/sdk/src/components",
      packageName: "@krak-stack/auth",
      platforms: [
        { name: "React", value: "react" },
        { name: "HTML", value: "html" },
      ],
    });
    yield* writeDocsItems("public/content", pages);
  }).pipe(Effect.provide(NodeServices.layer)),
);
```

Run the script from the project root before bundling. Use the same generated content directory with your [Docs service](/docs/docs). The writer replaces only the generated `_registry` subtree and rejects collisions with handwritten pages.

The writer includes installation commands, usage snippets, and declared registry dependencies in the generated Markdown. Docs renders them without a route-specific panel. Use `{ includeSetup: false }` as the third argument only if your site already renders its own setup panels.

## Define localized metadata

Put shared metadata in `registry-item.json` and keep `description.en.md` and `description.fr.md` as plain Markdown. The item’s `name` is the page slug. Put both translations directly in `meta.title` and `meta.description`:

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry-item.json",
  "name": "signin",
  "type": "registry:component",
  "meta": {
    "title": { "en": "Sign in", "fr": "Connexion" },
    "description": { "en": "Render a sign-in form.", "fr": "Affichez un formulaire de connexion." },
    "section": "components",
    "order": 1
  }
}
```

For a named page such as `invite.description.en.md`, use `invite.registry-item.json`. Set `meta.slug` only if the page slug differs from the item name. If you also set top-level `title` or `description` for shadcn, keep those fields as strings.

## Add shadcn install commands

Pass `registry: { path: "registry.json", namespace: "@example" }` to `loadDocsItems` to opt in. For each platform, the loader looks up `<item>-<value>` in that registry index. Set `registrySuffix: ""` on a platform that uses the unsuffixed item, or `meta.install.registryItem` if the base item name differs from the slug. For package-only docs, omit the `registry` option and do not publish the item in a shadcn registry.

## Add usage and previews

Keep descriptions at the component root and put previews and usage snippets in platform folders:

```text
packages/sdk/src/components/    ← itemsDir
└── signin/
    ├── description.en.md
    ├── description.fr.md
    ├── react/
    │   ├── preview.tsx
    │   └── usage.tsx
    └── html/
        ├── preview.ts
        └── usage.ts
```

Named descriptions such as `invite.description.en.md` use the same `invite.` prefix on preview and usage files. Existing flat filenames such as `react.preview.tsx` still work; nested files take precedence.

The loader only looks for platforms you list. For an HTML-only project, pass `platforms: [{ name: "HTML", value: "html" }]`. The `value` is the platform folder name; `name` is the display label. Omit `platforms` to skip platform discovery.

The setup uses [Markdown tabs](/docs/markdown#tabs) when more than one platform has content. For static previews, use Markdown images. For live previews, the generated tab carries a `preview` key. React Docs can resolve it through `options.previewTabs.render` to a component the host already registered. Without a resolver, the same Markdown still renders installation and usage. The loader does not import or execute previews.

Use the platform’s `previewFile` in `page.itemExamples` to look up its module in your app’s lazy import map. `PlatformPreview` from `@krak-stack/registry/docs/react` renders a React child or runs an Effect UI HTML mount callback. Docs owns the tabs; your app owns the imports and demo fixtures.

For libraries and services, use a shared `usage.ts` and put any install overrides in `meta.install`:

```text
itemsDir/
└── my-service/
    ├── registry-item.json
    ├── description.en.md
    ├── description.fr.md
    └── usage.ts
```

Use `meta.install.imports` to map source imports to their npm equivalents. When both install methods are available, the writer generates separate package and source tabs.
