# Component migration plan

Support Effect UI HTML across the KrakStack UI registry without replacing React. [Support](../src/components/support/index.ts) and DangerConfirmation are the reference implementations. Each KrakStack-owned UI feature should have an HTML renderer; upstream primitives should use their Effect UI Kit or effectcn equivalents. Services and server APIs do not need renderers.

## Architecture

- Keep the site's shadcn React primitives in `src/components/ui/` and Effect 4.2-compatible effectcn primitives in `src/components/effectcn/`. Both package and registry releases resolve primitives from the consumer's app, not from a KrakStack copy. Add `html.ts` beside the React renderer in each KrakStack feature directory.
- Follow the [multi-platform component guide](./multi-platform-component-style.md): share behavior, Effect schemas, and translations where useful; keep markup and interactions in the renderer. Each renderer uses its library's Tailwind defaults and the app's CSS theme. Match observable behavior and accessibility, not pixels.
- Preserve existing React package exports, registry item names, and caller-facing props when adding HTML. Verify both delivery paths: the npm `/html` entry point and the shadcn `-html` item must work in a standalone app without React.
- Use the local React `useModel` adapter in `src/lib/effect-ui-adapter/` for shared models. Include its source in shadcn items that need it; do not require private workspace packages in a standalone app.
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

Start with AsyncActionButton to establish the shared async-action pattern. Follow with CopyButton, CopyValue, Loading, and Pagination. Check upstream coverage before starting each batch.

The layout rollout is the starting point, not the end state. Keep complex ports in separate batches so their interaction and integration contracts can be verified. Where React relies on a React-specific host API, define the HTML integration explicitly rather than importing React or dropping the behavior.

| Group | Components to review | Default decision |
| --- | --- | --- |
| Feedback and small actions | Toast, AsyncActionButton, CopyButton, CopyValue, Loading, ErrorComponent, UnsavedChangesGuard | Reuse upstream primitives. Share state only where it encodes feature behavior. Give the HTML navigation guard a host integration instead of relying on TanStack React Router. |
| Choices and navigation | SelectWithCustomInput, TimezoneSelect, ChoiceCards, Stepper, AppSwitcher, MapMenu, IconInput, Pagination, locale and theme switchers | Verify that the HTML renderer preserves keyboard and selection behavior. |
| Inputs and uploads | EditableText, BulkListInput, UploadAttachment, FilePicker, DateInput, TimeInput, PhoneNumberInput, CronInput, ColorPicker | Keep parsing and validation renderer-independent where it helps. Preserve locale, value precision, and file-handling behavior; don't replace specialist dependencies just to share markup. |
| Motion and infrastructure | PresenceTransition, AutoHeight, AnimatedList, AnimatedNumber, KrakstackProvider | Keep renderer-specific implementation where host APIs are the point. Don't require a shared model. |
| Complex integrations | DataTable, VirtualizedCombobox, WebhookDeliveryTable, RichTextEditor, EmailEditor, ImageCropEditor, Form, EffectForm, NotificationMenu | Keep the existing React contract. Design HTML integrations separately around editing, virtualization, forms, and service requirements. |

Use the live `registry.json` and `packages/registry/package.json` as the inventory, including UI entries that aren't tagged `registry:component`. Track each item as **covered by upstream**, **HTML pending**, **blocked with a named dependency or contract**, or **verified on both renderers**. A blocker changes the order of work, not the scope.

### Remaining HTML work

Use the [component review checklist](./component-review-todo.md) to review each renderer and record follow-ups.

| Component | Needed before exposing an HTML install |
| --- | --- |
| Agent | The [experimental HTML widget](../src/components/agent/html-host.md) handles streaming and approvals; searchable mentions, scroll behavior, and preview parity are still pending. |
| MapMenu | The HTML renderer uses a scoped Google Maps adapter. Live browser verification with a real Google Maps key remains pending. See the [host contract](../src/components/map-menu/html-host.md). |
| Form and EffectForm | HTML supports submit-time validation, host-owned saves, file fields, and dirty-state tracking. Remote and virtualized search, automatic HTTP-status localization, and router interception remain pending. |
| DataTable | The [HTML renderer](../src/components/data-table/description.en.md) has sorting, selection, editing, and actions. Filters, pagination controls, virtualization, and other advanced React features remain pending. |
| EmailComposer | A React-free editor and export pipeline. The experimental HTML view still relies on React Email dependencies and isn't an install target. |

## Batch release checklist

- Existing package imports and shadcn install paths still work, or an explicitly approved breaking change has migration notes.
- Follow the [shared props and model standard](./multi-platform-component-style.md#shared-props): use one props schema, the options/behaviours pair for local state, and upstream primitives.
- Test shared rules at the model or schema level. Use focused browser tests for renderer-specific behavior such as focus, keyboard interactions, and dismissal.
- Verify affected npm and shadcn source installs. Test HTML in a clean app without React.
- Update the registry metadata date, rebuild the registry with `bun run registry:build`, and add a Changeset for consumer-visible changes. Update previews and usage examples where applicable.
- Keep batches independently revertible. Don't combine a renderer port with unrelated routing, data loading, or dependency rewrites.
