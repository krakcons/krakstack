# Strict consumer typing

Existing form, table, copy-button and combobox registry items are shared
infrastructure. VolunteerConnector exposed compatibility gaps under
`exactOptionalPropertyTypes`, checked indexed access, explicit returns and
type-aware linting.

Keep the existing component contracts, bilingual messages and product-neutral
behavior. No product copy, services, dependencies or auth policy belong in this
change. Record the package correction as a Changeset patch, update registry
metadata and rebuild generated output.

Install affected items with `bunx shadcn@latest add -o @krak-stack/form
@krak-stack/copy-button @krak-stack/virtualized-combobox @krak-stack/data-table`
after publication. Local acceptance uses the generated development registry
without reinstalling already-satisfied dependencies.

Anti-slop directives are source-toolchain configuration, not component behavior.
The registry build removes only standalone directives for that plugin; safety
comments, boundary types and other lint/TypeScript directives remain unchanged.
This prevents unused-suppression failures in consumers that do not run the
source repository's plugin. Source checks continue enforcing anti-slop.

Consumer acceptance must include strict typechecking without `@ts-nocheck`,
component behavior checks and the host's relevant form/table journeys.
No provider configuration, database mutation or publication is implied.
