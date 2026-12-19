# @krak-stack/registry

Tree-shakable components and Effect services from the KrakStack registry.

## Install

```bash
bun add @krak-stack/registry
```

Install the peer dependencies required by the items you use. Each item's registry documentation lists its dependencies and setup.

The bare package import exposes only `registryVersion`. To measure browser bundle
size, bundle the subpaths your app imports; the root entry does not load components
or services.

## Assets

See the [Assets guide](https://krakstack.net/docs/assets). Replace
`@krak-stack/assets` in existing imports with `@krak-stack/registry/assets`, keeping
the same subpaths. For example, the typed client is at
`@krak-stack/registry/assets/client`, and the table is at
`@krak-stack/registry/assets/asset-table/react` or `/html`.

Apps running the Assets server install the optional PostgreSQL, S3, and Xberg peers:

```sh
bun add @effect/sql-pg@^4.2.0 @distilled.cloud/s3@1.0.0-rc.24 @xberg-io/xberg@1.0.14
```

Apps using only the browser client or UI do not need those peers.

En français : remplacez `@krak-stack/assets` par `@krak-stack/registry/assets`
dans vos imports. Les dépendances PostgreSQL, S3 et Xberg sont nécessaires au
serveur Assets, mais pas au client navigateur ni aux composants.

## Renderer dependencies

Use `@import "@krak-stack/registry/tailwind-html.css";` for Effect UI HTML or
`@import "@krak-stack/registry/tailwind-react.css";` for React. Each scans
shared styles and the selected renderer. Use `tailwind.css` when your app
uses both renderers.

En français : importez `@krak-stack/registry/tailwind-html.css` pour Effect UI
HTML ou `@krak-stack/registry/tailwind-react.css` pour React. Utilisez
`tailwind.css` si votre application utilise les deux moteurs de rendu.

Effect UI HTML consumers do not need React or React DOM. React consumers
install the React peers required by their components, including
`react-day-picker` for Date Input, `@tiptap/react` and
`@tiptap/static-renderer` for Rich Text Editor, and `@react-email/editor`
for Email Composer.

Animation components require the optional `motion` peer; the phone-number input
requires the optional `libphonenumber-js` peer. Install these only when using the
corresponding components. Notification-menu consumers do not need either package.

Les composants animés nécessitent la dépendance paire facultative `motion` ; le
champ de numéro de téléphone nécessite `libphonenumber-js`. Installez ces paquets
uniquement pour les composants concernés. Le menu de notifications n'en a pas besoin.

## CloudNativePG on Alchemy

See the [CloudNativePG provider guide](https://krakstack.net/docs/provider-cnpg)
in the KrakStack docs.

`@krak-stack/registry/providers/cnpg` is a server-side entry point for Alchemy
stacks. Install its optional peers only if you use it:

```sh
bun add alchemy@2.0.0-beta.88 @alchemy.run/kubernetes@2.0.0-beta.88
```

Register `Kubernetes.providers()` in your stack and keep your existing state
backend. The entry point exports `Operator` and `BarmanPlugin` (Helm charts with
explicit version pins), plus `Cluster`, `DatabaseRole`, `Database`, `ObjectStore`,
and `ScheduledBackup` (typed Kubernetes manifests).

Pass `cluster`, `metadata`, and `spec` to custom resource constructors. To
reference a PostgreSQL cluster declared in the same stack from a `Database`,
pass `cluster: postgres.connection` and `spec.cluster: { name: postgres.name }`.

To migrate an existing declaration, keep the stack, logical ID, Kubernetes
identity, values, and removal policy unchanged. The constructors use the same
underlying `Kubernetes.Manifest` and `Kubernetes.HelmChart` resource types.
Review `alchemy plan` before applying. For production clusters, consider
`Alchemy.RemovalPolicy.protect()` to block deletion or replacement. The typed
specs follow the pinned upstream CRDs.

En français : ce point d’entrée côté serveur fournit des ressources
CloudNativePG et Barman Cloud pour Alchemy. Installez les deux dépendances
facultatives uniquement si vous utilisez ce module. Enregistrez
`Kubernetes.providers()` et attendez que l’opérateur et ses CRD soient prêts
avant d’appliquer les ressources. Lors d’une migration, conservez les
identifiants et les politiques de suppression, puis vérifiez `alchemy plan`
avant le déploiement.

## App-owned UI primitives

KrakStack does not bundle or install shadcn or effectcn primitives. Supply the
ones your features use under `@/components/ui` (Base UI shadcn) or
`@/components/effectcn` (effectcn compatible with Effect 4.2). For example, React
Support uses `button`, `dialog`, `field`, `input`, and `textarea` from shadcn.
HTML Support uses `button`, `dialog`, `field`, and `input` from effectcn.
Keep your existing implementations if they export the same API.

For npm UI imports, configure `@` to resolve to your app's source directory,
including for imports made by this package. In Vite, configure `resolve.alias`
and add `@krak-stack/registry` to `optimizeDeps.exclude` and, for SSR, to
`ssr.noExternal`. For Effect UI HTML, include `effect`, `effect/ui`,
`effect/ui/html`, and `effect/ui/kit` in `optimizeDeps.include` so the app and
package share one runtime in development.

For source installs, use your usual shadcn aliases. The CLI resolves React
primitives through `aliases.ui` and effectcn primitives under `effectcn/`
relative to `aliases.components`.

The `@krak-stack/registry/select` and `@krak-stack/registry/effectcn/form` exports
and the `@krak-stack/select` registry item are no longer available. Import the
equivalent primitives from your app. An existing local Select can stay in place.

## Lucide icons for Effect UI HTML

The npm package generates a named export for every icon in its bundled
[Lucide catalog](https://lucide.dev/icons/). Import by PascalCase name to render
inline SVG without React or a separate `lucide` dependency:

```ts
import { Camera, Check } from "@krak-stack/registry/lucide-effect";
import type { Html } from "effect/ui/html";

const StatusIcons = <Msg>(h: Html.H<Msg>) =>
  h.div.children(Camera(h, { size: 16 }), Check(h, { size: 16 }));
```

Icons inherit the text color and are hidden from assistive technology by default.
Label icon-only buttons on the button itself. Use `createLucideIcon` to adapt a
custom Lucide `IconNode`.

En Effect UI HTML, importez les icônes Lucide par leur nom en PascalCase. Elles
s’affichent en SVG sans React, héritent de la couleur du texte et sont masquées
aux technologies d’assistance. Donnez un libellé aux boutons composés uniquement
d’une icône. Le paquet npm fournit tout le catalogue Lucide inclus, sans
dépendance directe à `lucide`.

## Map radius selection

React Map Menu uses the shared KrakStack Select in inline and dialog presentations.
Default presets are 1, 2, 5, 10, 20, 40, 50, 60, 80, 100, 250 and 500 Km.
`radiusOptions` still overrides presets; values and callbacks remain numeric.
The radius popup exposes `data-map-menu-radius-popup` for host styling outside
the map root. Point mode has no radius control.

## Documentation

Write public Markdown in `public/content/<locale>/<slug>.md`. Include YAML
frontmatter with `title`, `description`, `section`, and a positive integer
`order`. Add `DocsApiGroup` from `@krak-stack/registry/docs/api` to your root
`Api` before `.prefix("/api")`. Register
`HttpApiBuilder.group(Api, "docs", Docs.apiHandlers)` and provide
`Docs.layer({ contentDir })` to those handlers. This serves localized documents,
navigation, and search and includes them in the root API's Scalar reference.
The host serves the raw Markdown.

Use `Docs` from `@krak-stack/registry/docs/react` or
`@krak-stack/registry/docs/html`, passing `slug` and `locale`. Configure URL
localization on `Docs.layer({ href })`, or override the link mapping with
`options.href` in React. The sidebar and active link use the document's canonical path.

React Docs loads the article and sidebar through the Docs API by default.
The registry site renders Docs on request and supplies initial page data
through `initialData` and adds interactive previews through `options`.
The footer links to the raw Markdown by default. Use `messages.source` to
override the localized label, or set it to `""` if the host doesn't serve raw Markdown.

For Effect UI HTML, provide `Docs.documentQueryLayer` on the server and
`docsBrowserDocumentLayer` from `@krak-stack/registry/docs/client` in the browser.
Without SSR, the document Query calls the Docs API on mount. The consumer
chooses which URLs to prerender and owns page redirects and HTTP status codes.

## Use

Import from the specific package subpaths you need:

```tsx
import { DataTable } from "@krak-stack/registry/data-table/react";
import { Otlp } from "@krak-stack/registry/opentelemetry";
import { BrowserOtlp } from "@krak-stack/registry/opentelemetry/browser";
import { Speech } from "@krak-stack/registry/speech";
```

Speech-to-text and text-to-speech use Cloudflare AI Gateway. See the [speech setup and API contract](https://krakstack.net/docs/speech); authentication and quotas stay application-owned. Schemas and the optional HTTP API contract are available from `@krak-stack/registry/speech/schema` and `@krak-stack/registry/speech/api`.

For durable notifications, install `@krak-stack/notifications`. Its optional
React administration views use registry's generic tables and forms, and are
available at `@krak-stack/notifications/admin/<feature>/react`. Registry does
not export those screens.

For packaged UI components, include the Tailwind source in your application stylesheet:

```css
@import "@krak-stack/registry/tailwind.css";
```

To install editable source instead of importing the package, use the shadcn registry:

```bash
bunx shadcn@latest add https://krakstack.net/r/data-table-react.json
```

## Server-side access

`@krak-stack/registry/access` defines project-scoped permissions, typed roles,
and Effect policies without an authentication provider:

```ts
import { defineProjectAccess } from "@krak-stack/registry/access";

const Access = defineProjectAccess({
  project: "courses",
  permissions: ["asset:read", "asset:delete"],
  roles: { viewer: ["asset:read"], admin: ["asset:read", "asset:delete"] },
});
```

The host authenticates callers, verifies their organization and role
membership, and provides `CurrentActor` for the request. Use
`Access.permissionsForRoles(verifiedRoles)`, or supply effective grants
from your own provider. `withPolicy(Access.permission("asset:read"))`
checks the qualified grant before running an Effect; it does not verify
identity or check ownership of a particular record.

To include another definition’s grants, use `Access.merge(OtherAccess)`.
This adds grants to matching role names without changing the original
definition, importing new roles, or changing either permission namespace.
For different names, pass `{ roles: { localRole: "otherRole" } }`; use `null`
to skip a local role. Unspecified mappings still match by name. The host
uses the merged definition to compute effective grants for verified roles.

Existing `@krak-stack/auth/access` middleware provides the same context.
Apps already using it can keep their Auth project definitions, including
the Auth-specific role and API key configuration.

The `@krak-stack/access` shadcn item installs the headless library only.
For the optional table, install `@krak-stack/access-table` (React) or
`@krak-stack/access-table-html` (Effect UI HTML). The matching package imports
are `@krak-stack/registry/access/table/react` and
`@krak-stack/registry/access/table/html`.

## Find components and documentation

- [KrakStack registry and docs](https://krakstack.net): browse items, dependencies, setup and usage.
- [Package exports](./package.json): available import subpaths.
- [Registry definitions](../../registry.json): item names, source files and documentation.
- [Source code](https://github.com/krakcons/krakstack): implementations and examples.
- [Changelog](./CHANGELOG.md): package releases.
