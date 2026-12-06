# @krak-stack/registry

Tree-shakable components and Effect services from the KrakStack registry.

## Install

```bash
bun add @krak-stack/registry
```

Install the peer dependencies required by the items you use. Each item's registry documentation lists its dependencies and setup.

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

Import any [Lucide icon](https://lucide.dev/icons/) by its PascalCase name.
The icons render inline SVG without React:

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
d’une icône.

## Map radius selection

React Map Menu uses the shared KrakStack Select in inline and dialog presentations.
Default presets are 1, 2, 5, 10, 20, 40, 50, 60, 80, 100, 250 and 500 Km.
`radiusOptions` still overrides presets; values and callbacks remain numeric.
The radius popup exposes `data-map-menu-radius-popup` for host styling outside
the map root. Point mode has no radius control.

## Shared integration documentation

Generate API, OAuth MCP, and webhook guides in a Bun server loader:

```ts
import {
  createIntegrationDocs,
  krakStackWebhookDocs,
} from "@krak-stack/registry/docs/integrations";
import { loadMdxDocsDirectory } from "@krak-stack/registry/docs/server";
import { webhookDefinitions } from "./webhook-definitions";

const pages = createIntegrationDocs({
  appName: "My App",
  origin: "https://app.example.com",
  api: true,
  mcp: true,
  webhooks: { ...krakStackWebhookDocs, events: webhookDefinitions },
  pages: await loadMdxDocsDirectory("src/content/docs"),
});
```

Pass records to `createDocsSource({ pages, locales: ["en", "fr"] })` through your
existing server function. Do not import the generator into browser code.
Each webhook definition has a `name`, `description: { en, fr }`, and an Effect
`payload` schema for the complete delivered JSON body. Reuse the sender's
definitions. The guide links an event summary to grouped field tables, expanding
references and nested objects, arrays, and dictionaries without schema dumps.
Required status applies within the containing object; variant-specific fields
are marked conditional. Source schema annotations retain their authored language.

All guides are opt-in. MCP assumes remote Streamable HTTP with OAuth.
`krakStackWebhookDocs` explicitly selects the KrakStack webhook sender's public
signing and delivery policy. Other senders must supply localized `verification`
and `delivery` Markdown. Never pass secrets. `webhooks: true` keeps the generic
guide without event definitions or sender-specific policies.

Defaults are `/docs/api-access`, `/docs/mcp`, `/docs/webhooks`, English/French,
section `integration`, and orders 1000–1002. Configure `basePath`, `section`,
`order`, `locales`, `api: { referenceUrl }`, or `mcp: { url }` as needed.
Local `pages` replace defaults by locale and slug. Reserve unique orders and
matching routing metadata across translations. This does not install endpoints.
For copied sources, install `@krak-stack/docs-integrations`.

Générez les guides API, MCP OAuth et webhooks sur le serveur Bun. Les définitions
d’événements produisent des tableaux de champs lisibles et regroupés par charge
utile. Réutilisez `krakStackWebhookDocs` pour les instructions de vérification et
de livraison de l’émetteur KrakStack. Les guides sont facultatifs et disponibles
en français et en anglais ; les pages locales remplacent les valeurs par défaut.

## Use

Import from the specific package subpaths you need:

```tsx
import { DataTable } from "@krak-stack/registry/data-table";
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
bunx shadcn@latest add https://krakstack.net/r/data-table.json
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
