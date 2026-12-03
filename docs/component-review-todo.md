# Component migration review

Review one component at a time in the local docs. Open `/docs/<slug>` and switch between **React** and **Effect UI HTML**. Check off a component after reviewing both renderers and recording any differences that need follow-up. An unchecked box means manual review is pending, not that automated tests failed.

For each component:

1. Compare the same preview scenarios: labels, icons, layout, variants, and states. Native primitive styling can differ.
2. Try the main interaction with mouse and keyboard. Check focus, disabled and empty states, and failure or retry where applicable.
3. Check English and French, and confirm **Usage** and **Installation** switch with the platform.
4. When reviewing code, check that common props come from `schema.ts`, shared local state uses `Options` and `Behaviours`, and controlled values stay host-owned. Check that the HTML install does not depend on React.
5. Read the React renderer first. For each shadcn primitive it uses, check that the HTML renderer uses the closest matching item from the effectcn registry. Compare the local adapter against the upstream source, including styling and state classes. Note any compatibility changes or intentional fallback to headless Kit parts or native controls.

Record findings as `component / platform / steps / expected / actual`. See the [migration plan](./component-migration-plan.md#remaining-html-work) for known gaps.

## Basics and feedback

- [x] `app-brand` — Static branding and consumer-owned links.
- [ ] `krakstack-provider` — Locale inheritance and overrides.
- [ ] `loading` — Inline and centered indicators; reduced motion.
- [x] `async-action-button` — Pending, success, failure, and retry.
- [x] `copy-button` — Sizes, clipboard feedback, and accessible names.
- [x] `copy-value` — Email icon, masking, reveal, auto-hide, and disabled state.
- [x] `danger-confirmation` — Confirmation phrase, dismissal, and focus return.
- [ ] `support-dialog` — Validation, attachments, submission, and retry.
- [ ] `error-component` — Retry, copyable diagnostics, and clipboard failure.
- [ ] `toast` — Announcements, dismissal, and timing.
- [ ] `unsaved-changes-guard` — Stay and leave actions; document the host navigation boundary.

## Inputs and pickers

- [x] `bulk-list-input` — Add, paste, validate, and remove entries.
- [x] `choice-cards` — Single and multiple selection, including keyboard use.
- [x] `color-input` — HEX editing and the browser-native color chooser on both platforms.
- [x] `cron-input` — Editing, validation, and schedule summary.
- [x] `date-input` — Picking, clearing, and keyboard navigation.
- [ ] `editable-text` — Save, cancel, failure, and focus restoration.
- [ ] `file-input` — Pick, drop, reject, and remove files.
- [ ] `icon-input` — Search, selection, and clearing.
- [ ] `image-crop-editor` — Crop, adjust, save, and cancel.
- [ ] `phone-number-input` — Country selection, formatting, and keyboard use.
- [ ] `select-with-custom-input` — Preset and custom values.
- [ ] `time-input` — Time changes and keyboard behavior in the HTML listboxes.
- [ ] `timezone-input` — Search, selection, and labels.
- [ ] `upload-attachment` — Upload, remove, pending, and failure.

## Navigation and settings

- [x] `app-switcher` — Open, select, and return focus.
- [ ] `editing-locale-switcher` — Active editing locale and selection.
- [ ] `locale-switcher` — Locale changes and language autonyms.
- [ ] `map-menu` — Inline and dialog modes, point/radius selection, and live Google Maps with a browser key.
- [ ] `pagination` — First/last boundaries, zero pages, and page size.
- [ ] `search-menu` — Results, keyboard navigation, and dismissal.
- [ ] `sidebar-layout` — Responsive collapse and navigation; review HTML shortcut and drag-rail gaps.
- [ ] `stepper` — Step navigation, validation, and focus.
- [ ] `theme-switcher` — Light/dark/system selection and host-owned HTML persistence.

## Display and motion

- [x] `animated-list` — Entry, exit, reordering, and reduced motion.
- [x] `animated-number` — Value transitions, formatting, and reduced motion.
- [x] `auto-height` — Expanding and shrinking content.
- [x] `code-block` — Rendering and copy behavior.
- [ ] `markdown` — Headings, links, lists, and embedded code blocks.
- [ ] `presence-transition` — Enter/exit and focus while closing.
- [ ] `stats-card` — Values, labels, and variants.

## Data, forms, and editors

- [ ] `data-table` — Sorting, selection, editing, and actions; review advanced feature gaps.
- [ ] `effect-form` — Validation, file fields, and host-owned submission.
- [ ] `email-editor` (deprecated) — Editing and keyboard reordering; review the HTML touch-drag gap.
- [ ] `form` — Validation, submission, retry, and dirty-state handling.
- [ ] `notification-menu` — Read state, actions, and empty state.
- [ ] `rich-text-editor` — Editing, formatting, and keyboard controls.
- [ ] `virtualized-combobox` — Single/multiple selection and keyboard navigation in a long list.
- [ ] `@krak-stack/registry/webhook-delivery-table/react` and `/webhook-delivery-table/html` — Status and delivery details; review HTML sorting and column-control gaps.

## Experimental HTML — no install target yet

- [x] `agent` — Review the [experimental host integration](../src/components/agent/html-host.md), including streaming, approvals, and missing interaction parity.
- [ ] `email-composer` — Review the experimental renderer and identify what still needs a React-free editor or export dependency.
