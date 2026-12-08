---
title: Technologies
description: Understand the technologies behind KrakStack and the role each one plays in a coherent full-stack architecture.
order: 2
section: getting-started
type: concept
---
# Technologies

KrakStack is built around a small set of technologies with clear responsibilities. The goal is not to collect popular tools. It is to combine foundations that stay explicit, compose well, and let an application grow without replacing its architecture at every layer.

## Why this stack

Every pillar is selected against three principles:

- **Production-ready.** The technology must solve real operational problems, support testing and observability, and remain dependable as an application grows.
- **Compatible with AI coding.** APIs, schemas, dependencies, errors, and source code should be explicit enough for coding agents to understand, modify, and verify safely. Strong conventions matter more than clever abstractions.
- **Open source.** The foundations of the application must be inspectable, portable, and usable without locking product architecture behind a proprietary platform.

The result is a stack built from focused tools rather than one framework that owns every decision. Each technology has a clear boundary, and KrakStack documents the patterns that connect those boundaries.

## React: Interface composition

[React](https://react.dev) is the rendering and composition model for the user interface. Its component model provides a stable boundary for reusable controls, product-specific views, and application layouts.

KrakStack uses React because it has a broad ecosystem, works well with server rendering, and keeps UI composition separate from routing, data loading, and backend behavior. Components remain ordinary React code that can be inspected, adapted, and tested without a framework-specific abstraction hiding them.

## TanStack: Application mechanics

[TanStack](https://tanstack.com) is the foundation of the frontend. It composes focused, headless tools that make difficult application mechanics easier without turning them into a closed framework:

- TanStack Start supplies the application runtime, server rendering, and server functions.
- TanStack Router provides type-safe routes, parameters, search state, loaders, and navigation.
- TanStack Form manages validated form state without prescribing presentation.
- TanStack Table and Virtual provide composable data-grid and virtualization primitives.

Each tool solves one complicated problem well, and the tools share a composable philosophy. They expose state and behavior instead of imposing a visual system, so KrakStack can connect routing, forms, and tables to the same domain model while keeping UI ownership in the application. Teams can adopt the pieces they need without surrendering the architecture of the frontend.

## Effect: Typed application behavior

[Effect](https://effect.website) is the foundation for services, validation, errors, concurrency, configuration, observability, and durable workflows. It replaces inconsistent combinations of exceptions, global state, and ad hoc utilities with one composable model for application behavior.

KrakStack uses Effect to define explicit capabilities and dependencies. Services compose with layers, inputs decode with Effect Schema, and failures remain typed and visible in function signatures. The same programs can run with production or controlled test implementations. Effect HttpApi extends that consistency to API contracts and handlers, while Effect workflows support operations that must retry or survive interruption.

Effect also has strong support for standards-based integration. KrakStack uses [OpenTelemetry](https://opentelemetry.io) for traces, metrics, and logs, and derives interfaces such as OpenAPI from typed contracts instead of maintaining parallel descriptions by hand. These standard boundaries keep systems interoperable and observable without coupling them to one vendor.

This consistency is especially valuable for agentic coding. An agent can inspect a schema, service interface, dependency layer, and typed error channel to understand what a program accepts, requires, and can fail with. Repeated architectural patterns give agents safer ways to extend the system and concrete checks for verifying their work.

This does not mean every React interaction needs to become an Effect program. Effect owns domain and operational behavior; React and TanStack own interface state and interaction. Keeping that boundary clear avoids unnecessary complexity.

## shadcn: Source-owned UI

[shadcn](https://ui.shadcn.com) is a distribution model rather than a closed component dependency. It copies components and registry items into the application, where they become project code.

That model matches KrakStack's goals:

- Teams can inspect and change every installed implementation.
- Components can follow the product's design language instead of a package vendor's theme.
- Registry items can distribute services, configuration, and full application patterns as well as UI.
- Updates arrive as reviewable source changes rather than hidden runtime behavior.

KrakStack also publishes package exports when dependency-managed reuse is the better fit. The registry and package are two delivery paths for the same architectural patterns.

## Tailwind CSS: Styling

[Tailwind CSS](https://tailwindcss.com) keeps styling close to component structure and makes design constraints visible in the source. It works naturally with shadcn's source-owned model: installed components can be restyled directly without overriding a packaged stylesheet or learning a separate theming API.

KrakStack uses shared tokens and shadcn primitives for consistency, then leaves product-specific visual decisions to the receiving application.

## Drizzle and PostgreSQL: Persistence

[PostgreSQL](https://www.postgresql.org) provides a durable, widely supported relational foundation with an exceptional extension ecosystem. It can grow beyond conventional relational workloads through extensions such as [PostGIS](https://postgis.net) for geospatial data and [pgvector](https://github.com/pgvector/pgvector) for vector similarity search, while keeping those capabilities in the same operationally mature database.

[Drizzle](https://orm.drizzle.team) keeps schemas and queries visible in TypeScript while staying close to SQL and PostgreSQL's actual capabilities. Together they provide predictable migrations, explicit relationships, and type-safe application queries without replacing the database model with a separate object abstraction. Effect services own database access and tenant boundaries so persistence details do not leak into UI or HTTP handlers.

## Paraglide: Localization

[Paraglide](https://inlang.com/m/gerre34r/library-inlang-paraglideJs) compiles translations into tree-shakable, type-safe message functions. English and French messages remain source-controlled, and missing or invalid message usage is caught during development rather than discovered as an untyped runtime lookup.

Localized routing and request-scoped locale resolution integrate with TanStack and Effect while translated copy remains separate from component logic.

## Why these technologies fit together

Each pillar owns a different concern:

| Concern               | Technology             | Responsibility                                                |
| --------------------- | ---------------------- | ------------------------------------------------------------- |
| Interface composition | React                  | Components, rendering, and interaction                        |
| Application mechanics | TanStack               | Routing, server runtime, forms, tables, and virtualization    |
| Domain and operations | Effect                 | Services, schemas, errors, APIs, workflows, and observability |
| Source distribution   | shadcn                 | Installable, inspectable, and customizable project code       |
| Styling               | Tailwind CSS           | Token-driven styles close to component structure              |
| Persistence           | Drizzle and PostgreSQL | Explicit relational schemas, queries, and migrations          |
| Localization          | Paraglide              | Compiled, type-safe translated messages and locale behavior   |

KrakStack supplies the connective patterns between these boundaries: how a validated form calls a typed service, how an API exposes that service, how a table represents server state, and how the resulting feature remains observable, localized, and installable. The stack stays modular, but the pieces are designed to work as one system.
