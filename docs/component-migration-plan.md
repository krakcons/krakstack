# Component migration plan

Migrate the registry in batches, starting with [Support](../src/components/support/index.ts) as the reference implementation and **DangerConfirmation** as the next component. The goal is to review every UI component and choose the right renderer, not to port every React component to HTML.

## Architecture

- Keep shadcn React primitives in `src/components/ui/` and Effect 4.2-compatible effectcn primitives in `src/components/effectcn/`. Keep KrakStack-owned features in their own directories under `src/components/` when migrating them. Add `html.ts` only for an identified use case.
- Follow the [multi-platform component guide](./multi-platform-component-style.md): share behavior, Effect schemas, and translations where useful; keep markup and interactions in the renderer. Each renderer uses its library's Tailwind defaults and the app's CSS theme. Match observable behavior and accessibility, not pixels.
- Preserve existing React package exports, registry item names, and caller-facing props when moving files. Treat npm exports and shadcn source installs as separate delivery paths. Keep Effect UI HTML source-only until a public entry point is explicitly planned and tested.
- Keep the React Effect UI adapter local to `src/lib/effect-ui-adapter/`. Include the needed source files in registry items that use it; don't require private workspace packages in a standalone app.
- Keep the local effectcn adaptations until the upstream registry is verified against Effect 4.2. Refresh them one primitive at a time. Don't add the old preview dependencies, a second theme, or Native support as part of this migration.

## Phases

### 0. Make the Support checks repeatable

- [x] Verify the packed npm and shadcn source installs in clean React apps. Both passed manual browser checks for opening, Escape dismissal, inline validation, failed submission, and successful retry.
- [x] Automate both consumer installs with `bun run test:support-migration`. The Playwright suite packs the npm package, serves the generated registry locally for the shadcn CLI, and installs each into a separate temporary app. Run it with Node, npm, Bun, Playwright Chromium, and npm registry access.
- [x] Exercise the HTML preview mount in the same suite with a submit callback that fails once. Cover Escape dismissal and focus return, accessible inline errors, and retry without losing the draft. Run just this browser check with `bun run test:e2e -- e2e/support-migration.spec.ts` when clean installs aren't needed.
- [x] Record the pre-pilot package exports, source registry items, and test results in the [migration baseline](./component-migration-baseline.md).

### 1. Pilot DangerConfirmation

DangerConfirmation shares its prop schema, translations, and Effect UI model between React and Effect UI HTML. React mounts that model with `useModel` and keeps the existing shadcn Alert Dialog and source import. Its npm entry points are `@krak-stack/registry/danger-confirmation/react` and `@krak-stack/registry/danger-confirmation/html`. The HTML source item is `@krak-stack/danger-confirmation-html`. Provide the host action and compose it inside an Effect UI HTML view:

```ts
import { Component } from "effect/ui";
import { DangerConfirmation, RunConfirmation } from "@/components/danger-confirmation/html";

const Confirmation = DangerConfirmation.pipe(
  Component.provide(RunConfirmation.layerFromConfirm(deleteWorkspace)),
);

// Inside an Effect UI HTML view:
Confirmation(h, { props: { title, description, triggerLabel, confirmation } });
```

Pass `title`, `description`, `triggerLabel`, and optionally `confirmation`, `locale`, `messages`, or `className` as props. React takes JSX title/description and controlled callbacks; HTML takes text and owns the trigger and dialog state.

- Document the current public props, export path, registry target, and async confirmation behavior before moving code.
- Use the appropriate upstream dialog primitive without changing the React API. Keep confirmation host-owned: the wrapper can manage pending and failure states, but must not own the caller's mutation or retry policy.
- Verify that the HTML entry point and source installer work without React.
- Verify keyboard cancellation and focus return, dismissal while confirmation is pending according to the existing contract, duplicate-submit prevention, failure handling, and success. Run the same install checks as Support before using this pattern for more dialogs.

### 2. Roll out by interaction family

These are review groups, not commitments to build HTML versions. Check upstream coverage before starting each batch.

The layout rollout moves existing React views, not their service implementations. Upstream primitives stay under `src/components/ui/` and `src/components/effectcn/`. Keep HTML ports of complex components separate until their interaction and integration contracts can be verified.

| Group | Components to review | Default decision |
| --- | --- | --- |
| Feedback and small actions | Toast, AsyncActionButton, CopyButton, CopyValue, Loading, ErrorComponent, UnsavedChangesGuard | Reuse upstream primitives. Share state only where it encodes feature behavior. Keep router-specific guards React-only unless there is an HTML routing use case. |
| Choices and navigation | SelectWithCustomInput, TimezoneSelect, ChoiceCards, Stepper, AppSwitcher, MapMenu, IconInput, Pagination, locale and theme switchers | Check keyboard and selection behavior first. Add a second renderer only when it can preserve the contract. |
| Inputs and uploads | EditableText, BulkListInput, UploadAttachment, FilePicker, DatePicker, TimePicker, PhoneNumberInput, CronExpressionEditor, ColorPicker | Keep parsing and validation renderer-independent where it helps. Preserve locale, value precision, and file-handling behavior; don't replace specialist dependencies just to share markup. |
| Motion and infrastructure | PresenceTransition, AutoHeight, AnimatedList, AnimatedNumber, KrakstackProvider | Keep renderer-specific implementation where host APIs are the point. Don't require a shared model. |
| Complex integrations | DataTable, VirtualizedCombobox, WebhookDeliveryTable, RichTextEditor, EmailEditor, ImageCropEditor, Form, EffectForm, NotificationMenu | Keep the existing React contract. Plan any HTML port separately around editing, virtualization, forms, or service requirements. |

Use the live `registry.json` and `packages/registry/package.json` as the inventory, including UI entries that aren't tagged `registry:component`. Record a disposition for each item: **upstream primitive**, **KrakStack feature with one renderer**, **shared feature with two renderers**, or **deferred with a reason**. Services and server APIs are outside this UI migration.

## Batch release checklist

- Existing package imports and shadcn install paths still work, or an explicitly approved breaking change has migration notes.
- Test shared rules at the model or schema level. Use focused browser tests for renderer-specific behavior such as focus, keyboard interactions, and dismissal.
- Verify affected package and source installs in a clean app. If an HTML view is source-only, say so in the docs.
- Update the registry metadata date, rebuild the registry with `bun run registry:build`, and add a Changeset for consumer-visible changes. Update previews and usage examples where applicable.
- Keep batches independently revertible. Don't combine a renderer port with unrelated routing, data loading, or dependency rewrites.
