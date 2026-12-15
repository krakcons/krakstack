# KrakStack Site

KrakStack Site is the public registry and documentation site for KrakStack. It publishes installable shadcn registry blocks, service libraries, configuration files, and documentation for building full-stack TanStack Start applications with Effect, Drizzle, Better Auth, Paraglide, and shadcn UI.

## Public Sites

- [template.krakstack.net](https://template.krakstack.net) - The live KrakStack template application. It shows the full-stack starter in action, including TanStack Start routing, Effect HTTP APIs, Drizzle/PostgreSQL persistence, shadcn UI, Paraglide i18n, and the reference CRUD patterns used by the template.
- [krakstack.net](https://krakstack.net) - This registry and docs site. It documents the components and services you can install into a KrakStack project.

## What This Repository Contains

- A TanStack Start site for browsing KrakStack registry items.
- Public registry JSON under `public/r/` for shadcn-compatible installation.
- Standard shadcn `registry-item.json` manifests live beside each feature. Renderer-specific items use `react/registry-item.json` or `html/registry-item.json`. `registry.catalog.json` lists the manifests in display order. Run `bun run registry:build` to regenerate the root manifest and public install files.
- Documentation pages for UI blocks, services, notifications, agents, lint/format config, and the KrakStack template.

## Packages

- [`@krak-stack/registry/assets`](./docs/assets.md) provides organization-scoped asset storage and document processing.
- [`@krak-stack/notifications`](./packages/notifications) is the recommended durable notification package. It owns PostgreSQL migrations, inbox and preference operations, delivery attempts, Effect persisted-queue jobs, workers, scheduling, and one-shot reminders.
- [`@krak-stack/registry`](./packages/registry) publishes tree-shakable components and source-compatible Effect services.

The registry items `service-notification` and `notification-channel-email-ses` remain available for applications that already use the legacy dispatcher. The legacy `notification-persistence` adapter has been removed. Use `@krak-stack/notifications` for durable persistence and follow the [migration guide](https://krakstack.net/en/docs/notifications) to adopt existing tables. `notification-menu` remains backend-neutral.

Package versions and changelogs are managed with Changesets. Run `bun run changeset`
with package changes, then `bun run version:packages` when preparing a release.
The three packages are versioned independently and published manually with Bun.
See the [package release workflow](.changeset/README.md).

For service structure and app integration, see [End-to-end services](docs/end-to-end-services.md), using Docs and Assets as examples.

## Getting Started

Install dependencies and start the development server:

```bash
bun install
bun --bun run dev
```

The dev server runs on port `3003` by default.

### Run the production build

Build once with Bun, then choose a host:

```bash
bun run build
bun run start       # Bun 1.4.4
npm run start:node  # Node 24
```

Both hosts serve `dist/client` and `dist/server` and default to port `3000`.
Run `bun run test:production` to smoke-test the same build on both runtimes.
For the release checks, including a prerendered Docs page and a clean registry consumer, run:

```bash
bun run registry:build
TEST_PRERENDER=1 bun run build
TEST_PRERENDER=1 TEST_REGISTRY_RUNTIME=1 bun run test:production
```

## Common Commands

```bash
bun run build
bun run test
bun check
bun lint
bun fmt

# Durable notifications package
bun run notifications:build
bun run notifications:test
bun run notifications:typecheck
bun run notifications:pack
```

Translations are stored in `src/messages/en.json` and `src/messages/fr.json`.

## Registry

Registry items are published as shadcn-compatible JSON files. For example:

```bash
npx shadcn@latest add https://krakstack.net/r/data-table.json
```

Use the docs site to browse available components, services, and configuration packages before installing them. Use [template.krakstack.net](https://template.krakstack.net) and the template source on GitHub when starting a full application.

## Stack

- TanStack Start and TanStack Router
- React
- Effect services, HttpApi, OpenAPI, and atoms
- Drizzle ORM and PostgreSQL
- Paraglide i18n
- shadcn UI and Tailwind CSS
