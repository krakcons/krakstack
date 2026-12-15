# Component style audit

2026-12-14 · Static source review against the [multi-platform component style guide](multi-platform-component-style.md).

Scope: 72 published component features: 66 shadcn registry features (125 install items), five npm-only Notifications features, and the npm-only Events Audit Log. This includes the registry Docs and provider entries, but excludes app-local page compositions, consumer-owned primitives, and unpublished renderers.

The audit checks semantic theme colors, shared class defaults, override behavior, and the presence of previews and usage snippets. It does not test browser rendering, computed contrast, or every preview interaction. React and HTML do not need to look identical; they should honor the same styling contract and demonstrate equivalent states.

## Fix first

1. **Stats Card — `classes.root` cannot remove the embedded default.** The guide promises that `classes={{ root: "" }}` removes the default for the slot. The embedded renderer instead appends the override to the hardcoded root on [React](../src/components/stats-card/react/index.tsx#L66) and [HTML](../src/components/stats-card/html/index.ts#L58). Resolve the variant-specific default once, then apply the override as a replacement. Keep active state styling independent of that slot.
2. **Map Menu — React hardcodes the primary action palette.** The React [confirm button](../src/components/map-menu/react/index.tsx#L545) uses a fixed peach background and zinc text, while [HTML](../src/components/map-menu/html/index.ts#L557) uses the host Button default. Use the native default or a semantic variant in both. Treat the configurable map overlay color separately; it is not a button theme token.
3. **Sidebar Layout — tooltips ignore the host theme.** [React](../src/components/sidebar-layout/react/index.tsx#L129) and [HTML](../src/components/sidebar-layout/html/index.ts#L327) both force a white tooltip with zinc text and a black ring. Leave the primitive's theme intact. In HTML, the [destructive variant](../src/components/sidebar-layout/html/index.ts#L52) also pairs a customizable background with fixed white text; check the foreground token against the actual theme contract.
4. **Toast, Data Table, Access Table — semantic states are pinned to palette shades.** Toast's [React icons](../src/components/toast/react/index.tsx#L89) have dark-mode adjustments that its [HTML icons](../src/components/toast/html/index.ts#L121) lack. [Data Table status badges](../src/components/data-table/classes.ts#L24) and the [Access Table allowed icon](../src/lib/access/table/classes.ts#L11) use fixed shades too. Use existing semantic tokens or consumer-configurable slots; keep a readable label or distinct icon so the state is not conveyed by color alone.
5. **Editing Locale Switcher — two sources of truth for the root slot.** React uses the [shared resolver](../src/components/editing-locale-switcher/classes.ts#L3), which defaults to full width below `sm`; [HTML](../src/components/editing-locale-switcher/html/index.ts#L60) hardcodes fit width at all breakpoints even though the HTML item ships `classes.ts`. Decide whether this is intentional; if not, share the default. If it is, name the HTML sizing as a renderer-specific default rather than duplicating the slot resolution.
6. **App Brand — the icon slot cannot reliably recolor the icon.** The [shared resolver](../src/components/app-brand/classes.ts#L35) returns a class override and a separate foreground color. [HTML](../src/components/app-brand/html/index.ts#L46) sets the color inline on the icon wrapper, while [React](../src/components/app-brand/react/index.tsx#L51) passes it as a color prop. Use a semantic text class at the slot boundary so callers can replace or clear it in either renderer.

## Documentation and verification

- All 59 registry React/HTML pairs have preview and usage files on both platforms. All 43 pairs with a `classes.ts` include it in both registry items. These are structural checks, not proof of visual or interaction parity.
- [KrakStack Provider](../src/components/krakstack-provider/description.en.md) now has localized descriptions alongside preview and usage files. The npm-only [Events Audit Log](../src/services/events/client/components/audit-log) has neither colocated descriptions nor preview and usage files; it is separate from the registry Audit Log Table.
- Ten registry pairs have no `index.preview.ts`: Async Action Button, Unsaved Changes Guard, Danger Confirmation, Presence Transition, Auto Height, Error Component, Locale Switcher, Theme Switcher, Editing Locale Switcher, and Sidebar Layout. This is not a failure by itself: some demos share other inputs or need distinct composition. When they change, compare scenario order, labels, states, and feedback across renderers.
- Verify the affected previews with a non-default light/dark theme and a narrow viewport. For slots, check omission, replacement, and `""` on both renderers. For interactive previews, compare visible keyboard focus and state feedback, not pixel snapshots.

## Per-feature results

`R` = React; `H` = Effect UI HTML. A dash means the static checks did not flag a style issue; it is not a visual pass. “Shared” records a feature-level `classes.ts`, not a requirement to add one.

| Feature                           | Platforms | Shared | Result                                                                                                              |
| --------------------------------- | --------- | ------ | ------------------------------------------------------------------------------------------------------------------- |
| Access Table                      | R/H       | Yes    | Fixed allowed-state color.                                                                                          |
| Agent                             | R         | —      | React only; experimental HTML is outside the published preview contract.                                            |
| Animated List                     | R/H       | Yes    | —                                                                                                                   |
| Animated Number                   | R/H       | —      | —                                                                                                                   |
| App Brand                         | R/H       | Yes    | Icon color bypasses the class slot.                                                                                 |
| App Switcher                      | R/H       | Yes    | —                                                                                                                   |
| Asset Input                       | R/H       | —      | —                                                                                                                   |
| Asset Table                       | R/H       | —      | —                                                                                                                   |
| Async Action Button               | R/H       | Yes    | —                                                                                                                   |
| Audit Log Table                   | R/H       | Yes    | —                                                                                                                   |
| Auto Height                       | R/H       | —      | Preview border belongs to the animated container, not an extra frame.                                               |
| Bulk List Input                   | R/H       | Yes    | —                                                                                                                   |
| Choice Cards                      | R/H       | Yes    | —                                                                                                                   |
| Code Block                        | R/H       | Yes    | —                                                                                                                   |
| Color Input                       | R/H       | Yes    | User-selected swatch color is content, not UI chrome.                                                               |
| Copy Button                       | R/H       | —      | —                                                                                                                   |
| Copy Value                        | R/H       | —      | —                                                                                                                   |
| Cron Input                        | R/H       | Yes    | —                                                                                                                   |
| CSV Column Mapper                 | R         | —      | —                                                                                                                   |
| Danger Confirmation               | R/H       | Yes    | —                                                                                                                   |
| Data Table                        | R/H       | Yes    | Fixed success/info badge colors; boolean-cell focus is intentionally drawn by the shared wrapper, not the checkbox. |
| Date Input                        | R/H       | Yes    | —                                                                                                                   |
| Docs                              | R/H       | Yes    | —                                                                                                                   |
| Editable Text                     | R/H       | Yes    | —                                                                                                                   |
| Editing Locale Switcher           | R/H       | Yes    | Root slot defaults drift between renderers.                                                                         |
| Effect Form                       | R         | —      | —                                                                                                                   |
| Email Composer                    | R         | —      | White email-preview iframe is a content canvas, not the app shell.                                                  |
| Email Editor                      | R/H       | Yes    | Legacy fixed email canvas colors are intentional; distinguish them from editor chrome.                              |
| Error Component                   | R/H       | Yes    | —                                                                                                                   |
| Events Audit Log (npm)            | R/H       | —      | No colocated docs, preview, or usage for this service-backed widget.                                                |
| Events Table                      | R/H       | —      | Delegates table styling to Data Table.                                                                              |
| File Input                        | R/H       | Yes    | —                                                                                                                   |
| Form                              | R         | —      | —                                                                                                                   |
| Hint                              | R         | —      | —                                                                                                                   |
| Icon Input                        | R/H       | —      | —                                                                                                                   |
| Identicon                         | R/H       | Yes    | Generated identity graphic is content.                                                                              |
| Image Crop Editor                 | R/H       | Yes    | —                                                                                                                   |
| KrakStack Provider                | R/H       | —      | No styled surface.                                                                                                  |
| Loading                           | R/H       | Yes    | —                                                                                                                   |
| Locale Switcher                   | R/H       | —      | —                                                                                                                   |
| Map Menu                          | R/H       | Yes    | Fixed React confirm button colors bypass the host theme.                                                            |
| Markdown                          | R/H       | Yes    | —                                                                                                                   |
| Notification Menu                 | R/H       | Yes    | —                                                                                                                   |
| Notifications: Campaigns (npm)    | R         | —      | —                                                                                                                   |
| Notifications: Contacts (npm)     | R         | —      | —                                                                                                                   |
| Notifications: Deliveries (npm)   | R         | —      | White email-preview iframe is a content canvas.                                                                     |
| Notifications: Operations (npm)   | R         | —      | —                                                                                                                   |
| Notifications: Presentation (npm) | R         | —      | Host can supply the table renderer; defaults to Data Table.                                                         |
| Pagination                        | R/H       | Yes    | Reference for shared layout slots.                                                                                  |
| Permissions Input                 | R/H       | Yes    | —                                                                                                                   |
| Phone Number Input                | R/H       | Yes    | —                                                                                                                   |
| Presence Transition               | R/H       | —      | Preview border belongs to the transitioning content.                                                                |
| QR Code                           | R/H       | —      | —                                                                                                                   |
| Rich Text Editor                  | R/H       | Yes    | —                                                                                                                   |
| Search Menu                       | R/H       | Yes    | —                                                                                                                   |
| Select With Custom Input          | R/H       | Yes    | —                                                                                                                   |
| Session Details                   | R/H       | Yes    | —                                                                                                                   |
| Sessions Table                    | R/H       | —      | Delegates table styling to Data Table.                                                                              |
| Sidebar Layout                    | R/H       | Yes    | Fixed tooltip palette; review HTML destructive foreground.                                                          |
| Stats Card                        | R/H       | Yes    | Embedded root slot appends rather than replaces.                                                                    |
| Stepper                           | R/H       | Yes    | —                                                                                                                   |
| Support Dialog                    | R/H       | Yes    | A launcher is appropriate because this preview demonstrates the dialog, not the standalone form.                    |
| Switch                            | R         | —      | —                                                                                                                   |
| Theme Switcher                    | R/H       | —      | —                                                                                                                   |
| Time Input                        | R/H       | Yes    | —                                                                                                                   |
| Timezone Input                    | R/H       | Yes    | —                                                                                                                   |
| Toast                             | R/H       | Yes    | Fixed icon colors; dark-mode treatment differs.                                                                     |
| Tracking Notice                   | R/H       | Yes    | —                                                                                                                   |
| Unsaved Changes Guard             | R/H       | —      | —                                                                                                                   |
| Upload Attachment                 | R/H       | Yes    | —                                                                                                                   |
| Virtualized Combobox              | R/H       | Yes    | —                                                                                                                   |
| Webhook Delivery Table            | R/H       | —      | Delegates table styling to Data Table.                                                                              |
