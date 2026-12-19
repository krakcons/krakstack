# @krak-stack/registry

## 0.11.35

### Patch Changes

- b80dabe: Show a centered error state in React and Effect UI HTML data tables. When refresh is enabled, users can retry from the error state.
- 612971c: Refresh data tables directly from the toolbar. Filter menus mark columns with an applied filter, and the no-results view can clear column filters without clearing the search. In Effect UI HTML, nested filter fields accept normal keyboard input.
- ca591b6: Date Input highlights today in the browser's time zone by default. Pass `timeZone` to use the user's preferred IANA time zone instead. Selected dates remain timezone-independent.
- 56d0bdf: Use Effect UI's `UiHttpApi` for the documentation queries. The registry now requires Effect 4.2.1 or later.

  Focus the active calendar day without scrolling when the Effect UI HTML Date Input opens.
- 71a78a9: Render Markdown directly with Effect UI, removing the `parse5` dependency. Pass `document` and `codeBlocks` from `compileMarkdown` to the Effect UI `MarkdownContent`. React continues to use `html` and `codeBlocks`.

  Use `::::Tabs` with `:::Tab{label="…"}` panels to author tabs with ordinary Markdown in both renderers. Existing YAML `tabs` fences still work.
- 6c0ea93: Remove rendererless component exports. Import React components from `@krak-stack/registry/<component>/react` and Effect UI HTML components from `@krak-stack/registry/<component>/html` where available. For example, replace `@krak-stack/registry/app-brand` with `@krak-stack/registry/app-brand/react`.

  Use `support/react` for the former `support-dialog` alias, `webhooks/react` for `webhooks/client`, `audit-log-table/react` for `events/client`, and `tracking-notice/react` for `events/tracking-notice`.
- 767dffd: Generate QR codes with a shared local encoder for React and Effect UI HTML, removing the `qrcode-generator` dependency from the registry package and source installs.

  Import `encode`, `encodeText`, or the `QRCode` Effect service from `@krak-stack/registry/qr-code` to generate a QR matrix for a custom renderer.

  Text with non-ASCII characters declares its UTF-8 encoding for QR readers and supports up to 2,952 bytes. ASCII text and raw bytes still support up to 2,953 bytes.
- 29c510a: Add `ReactIsland` for mounting React content in Effect UI HTML and `EffectHtmlIsland` for mounting or hydrating Effect UI HTML in React.
- 259c028: Add Markdown Input for React and Effect UI HTML with native rich text editing and a controlled Markdown value.

  Edit links, quotes, fenced code blocks, task lists, and strikethrough. Use the selection toolbar to format highlighted text or type `/` to insert a block.

  Opt in to template variables to insert literal `{{key}}` tokens from the toolbar or slash menu.

## 0.11.34

### Patch Changes

- Add `motionFromZero(renderer)` to `@krak-stack/registry/charts/motion` so stacked bars can enter from a shared zero baseline while keeping the wrapped TanStack motion preset. The React and Effect UI HTML chart docs include a live stacked-bar example.

## 0.11.33

### Patch Changes

- f3bedbd: Keep DataTable text and list badge icons at the same size, even when list badges are inside a button.
- Add an Effect UI HTML adapter for TanStack Charts with optional custom rendering and isolated SVG resources, plus shared shadcn themes and opt-in standard, spring, and lightweight motion presets for React and Effect UI HTML.

## 0.11.32

### Patch Changes

- 69e5a7f: Show the selected row count beside the result count in React and Effect UI HTML data tables without pagination.
- Support per-value icons, labels, and variants on DataTable list badges in React and Effect UI HTML.

## 0.11.31

### Patch Changes

- c94a0fe: Add `columnDefs[].cellRenderer` to the Effect UI HTML DataTable, matching where React configures custom cells. Render links or child components without changing the values used for search, sorting, filtering, or export.

## 0.11.30

### Patch Changes

- fce2d3d: Drop files directly onto the connected Asset Table in React and Effect UI HTML. Users with create permission can review dropped files before uploading, or use the Upload button.

  DataTable shows a centered empty state with English and French defaults, a customizable icon, and optional content below the message. Asset Table uses it without hiding its controls, and the empty state remains a drop target when uploads are enabled.

  Asset Table highlights only the grid during file drags, with the border outside the visible scrollbars. React row-action menus no longer lock page scrolling.
- Show skeleton rows that match each column type, with varied placeholder widths and list lengths, when a data table loads without rows. Keep existing rows visible with a localized updating indicator during refreshes.

  Reference columns can set `imageVariant: "none"` to show a title and description without an avatar, including while loading.

  Grouped tables show placeholder group headers on initial load, using real labels when supplied and reserving space for counts and actions until rows arrive.

  Initial loading shows three skeleton rows by default. Set `status.estimatedRows` to override the count.
- 8951c7d: Make documentation search respond immediately using navigation links, then search article text locally once the localized index has loaded.
- Use the EffectCN Badge for Effect UI HTML sidebar page headers, consistent with the shadcn Badge in React.

## 0.11.29

### Patch Changes

- c9c526a: Add an Edit action to the React and Effect UI HTML asset tables so users with update access can rename assets without replacing their files, changing their URLs, or losing indexed text.

  Reuse indexed passages independently of the filename, and validate passage byte ranges in PostgreSQL.
- 6a5a73a: Re-export Distilled S3's `Credentials` and `Endpoint` services as `S3Credentials` and `S3Endpoint` so apps can supply their own layers without importing Distilled Cloud directly. Assets layer options can override `S3_BUCKET` with `bucket`.
- Move Assets into `@krak-stack/registry/assets`. Replace `@krak-stack/assets` in existing imports with `@krak-stack/registry/assets`, keeping the same subpaths. There is no compatibility package. Install the optional `@distilled.cloud/s3`, `@effect/sql-pg`, and `@xberg-io/xberg` peers in server deployments that run Assets. Client and UI imports do not require them. Existing database migrations and workflow names are unchanged.

  The old Registry component imports also move: replace `@krak-stack/registry/asset-input/{react,html}` and `@krak-stack/registry/asset-table/{react,html}` with `@krak-stack/registry/assets/asset-input/{react,html}` and `@krak-stack/registry/assets/asset-table/{react,html}`, respectively. shadcn install commands are unchanged.

  Add a dependency-free root entry point that exports `registryVersion`, so tools such as Bundlephobia can resolve `@krak-stack/registry`. Continue importing components and services from their subpaths.

## 0.11.28

### Patch Changes

- 6112701: Add named Alchemy providers for cert-manager, ClickHouse, Gateway API, Grafana, KubeAI, Metrics Server, OpenTelemetry, Percona, and Traefik. Generated bindings preserve existing resource IDs and accept Alchemy outputs for chart ordering and custom manifests.

  Include upstream descriptions as JSDoc on generated Helm values and Kubernetes custom-resource types, including nested fields.

  Use the documented type names (for example, `OperatorValues`) in type positions. The `*Schema` names now export validators only.

  Add a `CertManagerV1212` chart binding for consumers pinned to cert-manager `v1.21.2` without changing the existing `v1.21.0` binding.

  Show constructor descriptions and preserve property hover docs for plain Helm values and Kubernetes specs passed inline. Alchemy Outputs remain supported.
- Use Effect's Markdown parser in Docs and Agent so their shared compiler no longer depends on `Bun.markdown`. Source installs no longer ship the legacy `@/lib/markdown` modules. Import the compiler from `@/components/markdown/server` and the React renderer from `@/components/markdown/react`.

  Remove the Bun runtime requirement from the Markdown and Docs registry items.

## 0.11.27

### Patch Changes

- 9197dca: Use Effect sockets for ClamAV. Supply `ClamAVTransport` to `ClamAV.layer` or `ClamAV.layerWith` using your server's TCP connector (`BunSocket.makeNet` or `NodeSocket.makeNet`). `ClamAV.layerTest` is unchanged.
- b2696a7: Generate Effect schemas for CNPG chart values and CRD specs and statuses, derive the public TypeScript types from them, and add a generated upstream reference.
- b2696a7: Add external CRD ownership for new CloudNativePG and Barman Cloud chart installations, and document the deletion and migration risks of chart-owned CRDs. Existing chart defaults are unchanged.
- b2696a7: Generate bindings for all five CloudNativePG charts and every served CRD in the pinned operator and Barman charts, including a lookup for the operator-managed FailoverQuorum.
- b2696a7: Replace the CNPG convenience wrappers with generated constructors. Custom resources now take `cluster`, `metadata`, and `spec`; the Helm constructors pin their generated chart versions and take native Helm options. Preserve existing names and Helm options when migrating.

  Import CNPG from `@krak-stack/registry/providers/cnpg` instead of `@krak-stack/registry/provider-cnpg`. The shadcn item remains `@krak-stack/provider-cnpg`.
- b2696a7: Generate CloudNativePG and Barman Cloud Helm values and CRD input types from pinned charts. The npm import is unchanged; new shadcn installs place the provider under `lib/providers/cnpg`.
- b2696a7: Cover all writable Barman Cloud ObjectStore v1 fields from plugin v0.15.0, including session credentials, Azure and GCS credentials, compression, and sidecar configuration.
- 9197dca: Use Effect's portable path module when loading documentation.

  The `docs/registry` file helpers now return Effects instead of promises. Run them with a layer that provides `FileSystem` and `Path`, such as `NodeServices.layer`.
- ef82574: Add a Keel Helm binding for Alchemy, pinned to chart `v1.2.2`, with a partial values schema for registry polling and common installation settings. Import it from `@krak-stack/registry/providers/keel` or install `@krak-stack/provider-keel` with shadcn.
- **Migration required before upgrading:** The feature docs loader no longer accepts frontmatter in `description.en.md` or `description.fr.md`. Move both translations of `title` and `description`, shared page metadata, and any install overrides into `registry-item.json` under `meta`. Keep the descriptions as plain Markdown. Handwritten docs outside the feature loader still use frontmatter.

  Package-only projects can use the same format without enabling shadcn installs. If upgrading from the Promise-based docs API, run `loadDocsItems` and `writeDocsItems` as Effects with a filesystem and path layer; awaiting them directly no longer generates pages.
- c12d925: Add a Longhorn Helm binding for Alchemy, pinned to chart `1.12.0`, and typed Longhorn resources including `RecurringJob`. Import it from `@krak-stack/registry/providers/longhorn` or install `@krak-stack/provider-longhorn` with shadcn.
- 9197dca: Remove the Bun-only `service-s3` registry item and its npm exports (`/service-s3` and `/service-s3/schema`). Use your host application's storage client instead. Assets continues to use Distilled Cloud's S3 client.
- 9197dca: Remove the standalone `service-file-extraction` registry item and npm exports. Web Fetch now calls Xberg directly; remove `Layer.provide(FileExtractionService.layer)` from your toolkit setup and continue providing an Effect HTTP client.

## 0.11.26

### Patch Changes

- Use `name` for the SQL name of CloudNativePG databases and roles. Use `resourceName` to preserve an existing Kubernetes object name; otherwise the wrapper generates a stable name scoped to the Alchemy stack and stage.

  Register `Kubernetes.providers()` directly instead of `CNPG.providers()`. Pass the Kubernetes connection as `cluster` and the CNPG target as `target: { name, namespace }` to database, role, and scheduled backup declarations.

## 0.11.25

### Patch Changes

- Add `@krak-stack/registry/provider-cnpg` and the `@krak-stack/provider-cnpg` shadcn item with typed Alchemy resources for CloudNativePG and Barman Cloud. Pass a cluster directly to databases, roles, and scheduled backups. Alchemy and its Kubernetes provider are optional peers of the npm package.

  Configure a shared Postgres target once with `CNPG.providers({ cluster, name, namespace })` instead of repeating it on every resource.
- Preserve badges on nested Docs sidebar links and expose optional page creation dates in Docs navigation.
- Render fenced Markdown tabs in React and Effect UI HTML. Generate installation, usage, and dependency information directly in registry item Markdown. React Docs can also resolve a tab's preview key to a live component registered by the host.
- Add `@krak-stack/registry/docs/registry`, a shared build-time loader for feature descriptions, configurable platform preview and usage files, and npm or shadcn installation metadata. Publish the generated pages for the existing Docs service.

  Export `PlatformPreview` from `@krak-stack/registry/docs/react` so apps can share live preview rendering, including Effect UI HTML mount, hydration, and cleanup.

  Reject generated routes that collide with redirects declared in handwritten docs before replacing the generated pages.

## 0.11.24

### Patch Changes

- Expose the Effect UI HTML icon picker at `@krak-stack/registry/icon-input/html`, including its TypeScript declarations.

## 0.11.23

### Patch Changes

- Fix the Effect UI HTML FileInput to use the public EffectCN FileDrop parts, so it works with an unmodified EffectCN installation.
- Use stock EffectCN Calendar, Menubar, Combobox, Dialog, and Toast APIs in HTML components so consumers no longer need KrakStack-specific primitive extensions.

## 0.11.22

### Patch Changes

- Add the Events API group, Effect UI queries, and reusable React and HTML event lists, session lists, and session details.

  Add an organization-scoped audit log endpoint and Effect UI query for the existing Audit Log Table. Audit-only hosts can mount it without analytics reporting.

  Support server-side text search in the Events Table and local search, event-type filtering, and date filtering in the session activity timeline.

  Add `StatsCardGroup` for connected metric cards and tabs, with native balanced wrapping where supported and an `active` highlight for the selected tab.

  Add seeded Identicon for React and Effect UI HTML, and use matching face identicons in the Sessions table and session overview.

  Use the shared CopyButton in the Effect UI error component and open the HTML editing locale menu below its trigger by default.

## 0.11.21

### Patch Changes

- Add an embedded StatsCard variant and connected tab styles for React and Effect UI HTML.

## 0.11.20

### Patch Changes

- Keep data table search inputs responsive while debouncing filter updates in React and Effect UI HTML. Align the search input with the toolbar menubar and keep the clear button the same size and position across renderers.

## 0.11.19

### Patch Changes

- Render the prefetched introduction on the default docs route. Show the shared Loading component when a docs article still needs to load, without replacing the sidebar or clearing its previous navigation links.

## 0.11.18

### Patch Changes

- Support `brand.imageSrc` in React and Effect UI docs layouts so logos use the standard AppBrand image styling.
- Fully hide the Effect UI HTML docs sidebar when closed, matching the React docs layout.
- Use EffectCN Tabs for the HTML notification menu and legacy email editor, and a swipe-to-dismiss Drawer for the mobile sidebar. The drawer blurs the page behind it, matching the React sidebar. Install `@effectcn/tabs` and `@effectcn/drawer` under `@/components/effectcn` before upgrading the affected components.
- b712135: Support nesting related pages under a parent page in the React and Effect UI HTML documentation sidebars.
- Use a multi-open accordion for permission groups in both React and Effect UI HTML. Install the shadcn `accordion` or `@effectcn/accordion` primitive for your renderer before upgrading.
- Keep the sidebar brand aligned as the rail collapses in both React and HTML, and show white, arrowed tooltips only for collapsed or truncated links. HTML consumers should install `@effectcn/tooltip` at `@/components/effectcn/tooltip` before upgrading.

## 0.11.17

### Patch Changes

- 34c7237: Add a controlled React CSV column mapper with source samples, required-field labels, and an English/French header toggle.
- b970b74: Report Cloudflare and AWS WAF challenges as blocked in the Web Fetch Toolkit. Explain authentication requirements, access denials, and rate limits, including valid Retry-After hints.

## 0.11.16

### Patch Changes

- Forward the placeholder to the Effect UI combobox so empty triggers show it even when the host uses the standard EffectCN trigger.
- 4674ef3: Make the Effect UI editing locale switcher fit its contents instead of stretching on narrow screens or inheriting the select trigger's minimum width.
- Fix the Effect UI icon picker trigger to show only the icon, center the empty state, and use the theme's primary text color for the browse link.
- Let HTML DataTable list columns opt into direct item activation with `directItemAction: true` when they have exactly one item action. Truncate long list menu labels while keeping the full label available.
- Show only one clear button in the HTML DataTable search and give it a distinct accessible name.
- Show headings in HTML DataTable toolbar menus and separate the clear filter and sort actions from the other options.

## 0.11.15

### Patch Changes

- Default read-only list columns in the Effect UI HTML Data Table to the same comma-separated summary and details menu as React. Explicit badge and icon displays and editable list controls are unchanged.

## 0.11.14

### Patch Changes

- **Breaking:** `Docs.apiLayer()` has been removed. Add `DocsApiGroup` from `@krak-stack/registry/docs/api` to your root `Api` before `.prefix("/api")`. Register `HttpApiBuilder.group(Api, "docs", Docs.apiHandlers)` and provide `Docs.layer({ contentDir })` to the handler layer.

  The `/api/docs/*` URLs are unchanged. Scalar now lists them under **Docs**, with descriptions of locale and query inputs, missing articles, legacy slugs, and search results.

## 0.11.13

### Patch Changes

- 7841a39: Replace the legacy docs catalog, integration generators, and documentation toolkit with a Markdown-backed `Docs` service, read-only HttpApi, and React and Effect UI HTML renderers. Hosts publish Markdown with frontmatter and pass a slug and locale to `Docs`. React accepts optional `initialData` for SSR and `options` for presentation without a provider. Both renderers share an Effect UI search query.
- Show a localized loading status in the Docs search menu while results are pending, instead of flashing an empty-results message.
- Highlight the current sidebar link when TanStack Router rewrites localized URLs.
- Restore localized previous and next article links in the React and Effect UI HTML documentation footers. Show the raw Markdown link by default with a localized label; hosts that don't serve raw Markdown can hide it with `messages.source: ""`.

## 0.11.12

### Patch Changes

- Add `defineResourceAccess` for exact-resource role checks across multiple resource types with one assignment lookup, independent of project-wide permissions.

  Pass a resource access catalog directly to Access Table to show which actions each role grants without loading assignments.

  Use `defineResourceAccessLabels` to type-check role and permission labels against a resource catalog.

  Use `rolesFromAssignments` as the `loadRoles` callback to bind grants to the active organization membership, so rejoining with a new membership does not restore old grants.

## 0.11.11

### Patch Changes

- Keep Asset Table selection controls visible during loading, refresh, and deletion.
  Hide the Data Table bulk actions menu when no rows are selected.
- Connected Assets uploads work with either Assets layer. Show file verification first, and show the malware check only when the server reports it. Keep publishing gated on verification and any required malware scan. UploadAttachment continues to support a separate Processing state.

  Stream connected upload progress over Server-Sent Events instead of polling from the browser.

  Use the server’s supported file types in the connected upload picker, and reject unsupported dropped files before starting an upload.

- Enforce FileInput’s `accept` rules for both choosing and dropping files, with a localized error and no change to the existing selection when a batch is rejected.

## 0.11.10

### Patch Changes

- Align Effect HTML data table list avatars and menu spacing with React. Support optional list image URLs, resource-style reference cells, and icons on list item actions.

  Match sticky data table headers, row actions, and results footers to the dialog background when rendered inside a dialog.

- Fix shadcn source installation of the React adapter and support HTML locale reads on both Effect 4.2.0 and 4.2.1.
- Add a QRCode component for React and Effect UI HTML. Both renderers generate accessible inline SVG locally using the same encoder.
- Import `{ React }` from `@krak-stack/registry/effect-ui-adapter/react` to define models with `React.component(options).make(behaviours)` and read typed query snapshots with `React.useView(Component, props)` instead of `useModel`. Source installs place the adapter at `@/lib/effect-ui-adapter/react`.
- Share asset library query wiring across React and Effect UI HTML. React reads query snapshots directly while preserving the existing asset library API and refreshing the list after publish or delete.
- Use the same clipboard command layer for React and HTML CopyButton. React copy callbacks receive the command outcome without recreating the model when callback props change.
- Add `React.useCommandBinding` for commands backed by React callback props. EditableText, DangerConfirmation, and Support use it to pick up updated callbacks without remounting their models.

## 0.11.9

### Patch Changes

- bac7f20: Add a headless Access registry item and separate React and Effect UI HTML source installs for Access Table. The table renders role grants and optional API-key permissions from a project access definition. Package imports are `@krak-stack/registry/access/table/react` and `/html`.
- bac7f20: Keep keyboard focus visible on attachment action buttons without outlining the surrounding attachment or clipping the ring in scrolling lists.
- 386a549: Add built-in Download and Copy link actions and show image thumbnails beside filenames in the React and Effect UI HTML Asset Table. Set a stable, authorized `url` on each row, or keep handling actions in the app.

  Effect UI HTML Data Table row actions accept an optional icon renderer, which Asset Table uses to match the React row menu icons.

- bac7f20: Refresh managed image thumbnails after an asset is replaced without changing its shared link. Show image thumbnails in selected Asset Input attachments.

  Show local image thumbnails in the upload dialog, both before upload and during progress.

- 386a549: Move the React and Effect UI HTML implementations of Asset Input and Asset Table into the Assets package. Both packages build from that source, so existing registry imports and source installs keep working.
- bac7f20: Expose project roles, permission policies, and `CurrentActor` through `@krak-stack/registry/access`, without coupling reusable services to an authentication provider. Assets reads the verified request actor directly and ships a standalone `AssetsAccess` role definition. `Assets.apiLayer()` uses those grants by default and accepts an explicit permission matrix for existing projects.

  Compose Registry access definitions with `.merge(AssetsAccess)`. Matching role names gain the incoming grants without replacing existing grants or importing new roles. Override role matches when the names differ.

  Mount an authorized asset list and stable file redirects through `Assets.apiLayer`, with a typed `AssetsApi` contract.

  Expose a typed HTTP client at `@krak-stack/assets/client` and the opt-in `AssetList` Query at `@krak-stack/assets/queries`. List-only callers receive metadata without file URLs.

  Export `assetWorkflowsLayer` to register document processing and upload scanning together on the application's workflow engine.

  Complete browser uploads using the reserved asset ID, with a separate attempt ID only for replacements. Poll upload status on the asset URL, and open or download the file using its stable `url`. Organization asset statistics are computed in PostgreSQL.

  Consolidate asset listing and organization-wide stats into `GET /api/assets`. The route returns all matching assets without server-side pagination.

  Start uploads at `POST /api/assets`, fetch details at `GET /api/assets/:assetId`, and search or read document chunks at `GET /api/assets/:assetId/chunks`. HTTP clients use chunk IDs instead of processing IDs.

  Move asset authoring HTTP handlers into the package: document retrieval, statistics, scanned uploads, replacement, and bulk deletion. Upload intents bind actor, organization, and replacement target. Export browser transport and mutation Commands through `@krak-stack/assets/commands`.

- 386a549: Add built-in image, icon, and description support for virtualized combobox options in React and Effect UI HTML. Asset Input now uses the built-in option layout.
- 386a549: Add Effect UI HTML versions of Asset Input and Asset Table. Share upload staging, progress, cancellation and publication retry between React and Effect UI, while keeping transport and asset selection application-owned.

  Keep publication retries isolated to their upload job, preserve cancellation when the HTML field is disabled, and match the React asset picker’s trigger and option alignment.

- 386a549: Show a rounded progress bar that fills the remaining space beside the Uploading label in React and Effect UI HTML attachments.

  Restore the default Effect UI HTML attachment icons when no custom file icon is supplied.

- bac7f20: Add a controlled Permissions Input for React and Effect UI HTML. Hosts supply grouped, assignable permissions and receive selection changes without coupling the picker to an authentication provider.
- 386a549: Use the same default Data Table row height and separators in React and Effect UI HTML. Override them with `classes.row` on either renderer.
- 504c0e3: Center the active navigation link when Sidebar Layout opens without scrolling the page or re-centering on every navigation.

## 0.11.8

### Patch Changes

- a1f54d4: Use matching file-type icons in File Input, the asset picker, selected attachments, and upload dialogs. Recognize more formats, including archives, presentations, code, fonts, and ebooks.
- 03de257: Show only the attachment and its remove control after a single file is selected in File Input. Removing the file restores the picker.
- 03de257: Add React Asset Input and Asset Table components for selecting, browsing, and uploading files with application-owned transport and publication.

  Asset Input supports drag-and-drop, local file selection, and choosing an existing asset from attachment cards in one control. It displays the selected asset as a removable attachment.

- a1f54d4: Keep long filenames from widening Asset Input previews and upload dialogs.
- ac36f9a: Allow map visibility, confirmation actions, and browser location to be configured independently.

## 0.11.7

### Patch Changes

- 176df1a: Add an Effect UI HTML Tracking Notice with the same analytics preferences and browser privacy protections as the React version.

  Share the consent subscription and save command between both renderers.

- 176df1a: Show the result count in a sticky footer in React and Effect UI HTML data tables when pagination controls are not shown.
- 4ff6d8a: Add a React Switch with rectangular and rounded shapes and optional localized on/off text.
- 176df1a: Let the audit log table fill the available height, with scrollable rows and pagination below them.

  Add an Effect UI HTML audit log table with the same localized columns and server pagination.

- 176df1a: Verify that analytics preference changes are saved to the cookie before reporting success, and use a single consent read when checking whether analytics was accepted before navigation.

## 0.11.6

### Patch Changes

- Add an opt-in badge display for text columns in React and Effect UI data tables. Badges support configurable labels, leading icons, and variants, and filter and export by their original values.

  List columns can also display each item as a badge. Read-only Effect UI lists open a dropdown even when every item fits in the cell.

- Keep boolean cells as checkboxes in Effect UI tables with row activation, and match inset cell focus styling across React and Effect UI.
- Expose the collapsed icon state to HTML sidebar headers so organization switchers use their compact styling.

## 0.11.5

### Patch Changes

- 72c4875: Use the consumer's shadcn and Effect 4.2-compatible effectcn primitives instead of bundling or installing them. Supply the primitives used by your features at `@/components/ui` or `@/components/effectcn` and configure your bundler to resolve those aliases from npm UI imports.

  The `@krak-stack/select` item and the `@krak-stack/registry/select` and `@krak-stack/registry/effectcn/form` exports have been removed. Import the equivalent primitives from your app; existing installed copies can remain in place.

- 72c4875: Match AppBrand padding in the expanded Effect UI and React sidebars while keeping the brand icon visible in the collapsed rail.
- 72c4875: Show boolean and list filter choices directly in Effect UI data table submenus, and display the active filter count in a badge.
- 72c4875: Add React and Effect UI documentation layouts and article shells with shared search behavior and a shared props schema.

## 0.11.4

### Patch Changes

- 57a12a9: Refine Search Menu dialog spacing and allow embedded previews to handle the keyboard shortcut without opening the site search. Keep React result icons out of search state to avoid stalls when switching preview platforms.
- 88c42bd: Add `Hint` and `SolidLightbulb` to the `./hint` export. The bulb uses the theme's primary color while field hover, focus, or tap reveals the inline guidance.

## 0.11.3

### Patch Changes

- Expose the full Lucide icon catalog as typed Effect UI HTML renderers at `@krak-stack/registry/lucide-effect`, including aliases and `createLucideIcon` for custom icons.

  Use the shared renderers for built-in icons in packaged HTML components and show how to use them in component examples. Copied-source installs stay self-contained.

## 0.11.2

### Patch Changes

- Export the React `useModel` hook at `@krak-stack/registry/effect-ui-adapter/react`.

## 0.11.1

### Patch Changes

- 6cc75d9: Make AppBrand non-interactive in React and add a static Effect UI HTML renderer. Move any existing `to`, `href`, and link props to a surrounding link. Remove `to={null}` from static instances.
- 63bc4fc: Add an Effect UI HTML AsyncActionButton with an `/async-action-button/html` package import and `@krak-stack/async-action-button-html` source install. React and HTML share pending, retry, and duplicate-activation behavior. Existing React imports and props remain supported.
- f450775: Add Effect UI HTML renderers and shadcn install items for CopyButton and CopyValue. React and HTML share clipboard feedback and reveal behavior. Existing React imports and props remain supported.
- 241f843: Use the ghost variant for the Code Block copy button in React and Effect UI HTML.
- 3a7ae58: Expose typed `classes` overrides for shared style slots in React and Effect UI HTML components. Existing styling props continue to work.
- 3a7ae58: Add React DataTable workflows to Effect UI HTML: search, typed filters and dates, controlled client and server paging, column visibility and resizing, grouping, gallery, CSV and JSON export, row reordering, list actions, and row windowing. The platform previews share the same project data.

  Match the React table’s full-width header triggers, column-edge resize handles, and compact row actions. Resize by dragging or using the arrow keys, or double-click the handle to restore the default width.

  Share table layout classes across React and HTML. Align selection checkboxes, style the Selected actions menu, keep overflowing content inside its cell, and align relationship cells and group rows.

  Place search and the menubar inline when space permits, and wrap the toolbar and menu controls on narrow tables.

  Keep the HTML bulk-action count and targeted rows in sync, move rows between groups when dropped onto a row or card, and request the last valid server page when the current page disappears.

- bc3aeab: Keep React DataTable hydration consistent when saved preferences load early, and keep the table mounted while preferences are being saved.
- 241f843: Use the same Effect UI model for React and HTML DataTable state and saved preferences. Existing React query callbacks and saved browser preferences continue to work.

  Both renderers also share the row-processing pipeline. Current-page exports now match the rows shown when client-side grouping turns pagination off.

- be6c9c6: Rename `DatePicker` to `DateInput` and replace the `date-picker` registry and package paths with `date-input`. The calendar and clear buttons sit inside the field in React and Effect UI HTML and accept overrides through `actionClassName`.
- be6c9c6: Rename Cron Expression Editor to Cron Input. Use the `CronInput` export from `@krak-stack/registry/cron-input/react` or `@krak-stack/registry/cron-input/html`, and `@krak-stack/cron-input` or `@krak-stack/cron-input-html` for shadcn installs. The docs moved to `/docs/cron-input`. Both renderers use Effect's built-in `Cron` module. The input still accepts five fields, but previews now follow Effect's cron semantics. Check schedules that combine wildcard steps in one day field with a restricted other day field, or use `cron-parser` extensions such as `L` and `#`.
- Fix source installs under custom component aliases and keep HTML-only registry installs free of React. Preserve the existing Support, Danger Confirmation, Events, and Webhooks React imports. Restore the published React Select defaults and the Map Menu 50 Km preset, and focus the search field when the HTML Search Menu opens. Notifications inbox and administration components now declare the registry version that provides their renderer imports.
- 62fd4ea: Remove the Form and Effect Form HTML adapters and their source-install items. Use Effect UI's built-in form validation (`Validation` from `effect/ui`) instead of `@krak-stack/registry/form/html` or `@krak-stack/registry/effect-form/html`. The React components are unchanged.
- 3a7ae58: Rename `TimezoneSelect`, `ColorPicker`, and `FilePicker` to `TimezoneInput`, `ColorInput`, and `FileInput` in React and Effect UI HTML. Update imports, source installs, and docs links to `timezone-input`, `color-input`, and `file-input`; the old names and paths are no longer available.
- 6cc75d9: Add an Effect UI HTML renderer for Loading. Both renderers share localized labels, layout variants, and reduced-motion support.
- be6c9c6: Use the browser-native color chooser in React, matching Effect UI HTML, and remove the `react-colorful` dependency. `contentClassName` now styles the swatch rather than the old React popover.
- bc3aeab: Make the HTML Notification Menu's bulk archive action and notification rows fill the popover, matching the React layout.
- 6cc75d9: Add controlled Pagination for Effect UI HTML, with shared React and HTML props, localization, and page-navigation rules.

  Hide the page number and disable page navigation when there are no pages.

- d070a0a: Add Effect UI HTML renderers for more registry components, with shared prop schemas, renderer-neutral behavior where applicable, and separate React and HTML install entries. Existing React imports remain available.
- 3a7ae58: Let the React Effect UI adapter inherit a message log from context without adding logging props to individual components.
- 8f17684: Declare the optional TanStack Form Core peer used by the emitted React form types. Install it alongside TanStack React Form when consuming the form declarations.
- bc3aeab: Use renderer-specific component imports for the Webhook Delivery Table, Audit Log Table, and Tracking Notice. These components now have independent source installs, previews, and docs under Webhooks and Events.
- 3a7ae58: Remove the unused direct `date-fns` dependency. The calendar still gets it through `react-day-picker`.
- 3a7ae58: Remove the legacy Drizzle notification persistence adapter, its package exports and source-install item, and the optional `drizzle-orm` peer. Use the `@krak-stack/notifications` migration guide to adopt existing tables. This change does not drop or modify database tables.
- 241f843: Export the shared component docs page layout, platform example, installation tabs, and Effect UI HTML preview host for package-owned documentation. Export the existing Effect 4.2 effectcn button and field styles for consumers building HTML forms.
- 3a7ae58: Share feature styles between React and Effect UI HTML components without changing their appearance, and include the shared class files in both source installs.
- 62fd4ea: Align the support dialog's reply email label with the start of the input in React and Effect UI HTML.
- 62fd4ea: Show the selected light, dark, or system icon in Theme Switcher, independent of the document theme.
- 62fd4ea: Rename `TimePicker` to `TimeInput` and replace the `time-picker` registry and package paths with `time-input`. Use a native time field for direct editing in both renderers. The browser controls the field’s display format; `hourCycle` still controls the clock menu, whose AM and PM lists now start at 12. The clock and clear buttons sit inside the field, and the Effect UI menu has scrollable time columns.
- 62fd4ea: Remove the browser’s default popover background from the Effect UI Virtualized Combobox so only the themed popup is visible.
- bc3aeab: Use the shared Effect UI DataTable for webhook deliveries. The HTML `QueryChanged` event now sends DataTable query fields for server-side search, filters, sorting, and pagination. CSV export stays host-owned.
- 62fd4ea: Use `@krak-stack/registry/webhook-delivery-table/react` or `@krak-stack/registry/webhook-delivery-table/html` for `WebhookDeliveryTable`. The equivalent `/webhooks/react` and `/webhooks/html` aliases and the existing `/webhooks/client` React import are also available. The source install items are `@krak-stack/webhook-delivery-table` and `@krak-stack/webhook-delivery-table-html`.

## 0.11.0

### Minor Changes

- 82519d5: Add explicit `/react` and `/html` imports for Support and DangerConfirmation. The existing React imports remain available as aliases. Install the HTML source with `@krak-stack/support-dialog-html` or `@krak-stack/danger-confirmation-html`. Existing React source install commands are unchanged.

### Patch Changes

- 638519a: Add `@krak-stack/registry/async-action-button/react` as the explicit React entry point. The existing npm import and shadcn install command remain supported.
- 74bceea: Add explicit React entry points at `@krak-stack/registry/copy-button/react` and `@krak-stack/registry/copy-value/react`. The existing npm imports and shadcn install commands remain supported.
- b1871af: Add `@krak-stack/registry/editable-text/react` as the explicit React entry point. The existing npm import and shadcn install command remain supported.
- 9f769d7: Require Effect 4.2 for the registry and use the UI and UI Kit built into `effect`.
- 82519d5: Add an Effect UI HTML KrakstackProvider for shared locale configuration. Support and DangerConfirmation inherit its locale unless explicitly overridden. The existing React provider import remains supported.
- 6b8496b: Add explicit `/react` entry points for the remaining KrakStack registry components. Existing npm imports and shadcn install commands remain supported. Component docs show the matching live preview, usage, and install target.
- 9f769d7: Share Support’s message schema, English and French defaults, and locale overrides between the React and Effect UI HTML views.
- be41f07: Extract reusable support draft and request rules without changing the React support API.
- 805d5bd: Validate form field error messages, preserve readonly combobox option types, and
  handle clipboard failures from synchronous button callbacks. Tighten table view
  selection at the Base UI boundary.
- 294ec12: Allow individual Support layout class overrides and render icons as inline Lucide SVG.
- 247eb93: Include the React Effect UI adapter as local source in Support's registry install so it no longer needs a private workspace dependency.
- 9f769d7: Use the shared Support model for React forms, pages, and dialogs. The React preview uses the public dialog.

  Show Support’s inline schema errors instead of native browser validation popups in both renderers, and mark invalid controls with the theme’s destructive border color.

  Show separate inline validation messages for the support message and reply email.

- 9f769d7: Move shared Support styles from the validation schemas into the component's shared entry point without changing the React or HTML views.
- f382af2: Use native Tiptap JSONContent and standard Tiptap extensions in RichTextEditor, without the KrakStack versioned rich-text format or conversion layer. This changes the value/onChange contract: old version 1 documents are not accepted or silently migrated.

  Fix caret placement inside links and apply URL edits or removal to the full existing link.

  Add Email Composer: a document-style editor using the shared RichTextEditor surface, @react-email/editor extensions, and continuous HTML/plain-text previews with escaped variable samples instead of an export button. Keep programmatic React Email export available. Deprecate the drag-and-drop Email Editor, retaining its frozen legacy document support only for existing integrations.

- 247eb93: Use shadcn/ui for React Support and Effect 4.2-compatible effectcn source for its HTML view. Use Tailwind and the app's CSS theme instead of the shared theme package. Remove the KrakStack Button, Dialog, Field, and Theme entries and the Native Button export. The Support component entry points remain available; import `@krak-stack/registry/tailwind.css` from your Tailwind entry sheet for packaged React Support.
- 2aeb055: Add `features.virtualization.scroll: "internal"` to fill a height-constrained flex column while keeping the toolbar and pagination outside the internal scroll area. `"page"` still scrolls with the browser, and `"table"` retains the existing height cap.

## 0.10.20

### Patch Changes

- 18f5e37: Anchor select menus to their trigger instead of overlapping the selected option.
  Keep narrow menus at trigger width and constrain wider menus to the available
  viewport. Apply these defaults to forms, tables, pagination and editing-locale
  selectors through a KrakStack-owned Select registry item; preserve positioning overrides.
- 08b3ce9: Add a 50 Km map radius preset and use the shared KrakStack Select for radius
  selection. Preserve numeric callbacks, custom radius options, point mode and
  inline/dialog behavior. Radius labels consistently use “Km”.
- 805d5bd: Validate form field error messages, preserve readonly combobox option types, and
  handle clipboard failures from synchronous button callbacks. Tighten table view
  selection at the Base UI boundary.
- f382af2: Use native Tiptap JSONContent and standard Tiptap extensions in RichTextEditor, without the KrakStack versioned rich-text format or conversion layer. This changes the value/onChange contract: old version 1 documents are not accepted or silently migrated.

  Fix caret placement inside links and apply URL edits or removal to the full existing link.

  Add Email Composer: a document-style editor using the shared RichTextEditor surface, @react-email/editor extensions, and continuous HTML/plain-text previews with escaped variable samples instead of an export button. Keep programmatic React Email export available. Deprecate the drag-and-drop Email Editor, retaining its frozen legacy document support only for existing integrations.

- 2aeb055: Add `features.virtualization.scroll: "internal"` to fill a height-constrained flex column while keeping the toolbar and pagination outside the internal scroll area. `"page"` still scrolls with the browser, and `"table"` retains the existing height cap.

## 0.10.19

### Patch Changes

- Add optional `showLabel` and `icon` props to `CopyValue` for a visible input label and a leading decorative icon.

## 0.10.18

### Patch Changes

- Default browser OpenTelemetry exports and ingestion to `/api/diagnostics/{events,spans,measurements}`. Collector endpoints are unchanged. Use explicit browser `urls` and server `HttpApiOtlp.layerWith` paths to keep a custom deployment or the old `/api/otel/v1/*` routes.

## 0.10.17

### Patch Changes

- Export `SupportPage` with a responsive heading and description above the inline support form. It shares localization and submission options with `SupportForm` and `SupportDialog`.

## 0.10.16

### Patch Changes

- Add an `optional` prop to Effect Form fields to display a localized optional marker without changing schema validation.
- Add a clear button inside the Search Menu input that keeps the dialog open, reset the results scroll position when the query changes, and keep the first match selected when externally filtered results update.
- Add `SupportForm` for inline support pages, shared by the existing `SupportDialog`. Both support an optional, editable reply address, a direct email link, and a checkbox for including error details. Add a feedback render slot to `ErrorComponent`.

## 0.10.15

### Patch Changes

- Export a standalone Effect ClamAV client at `@krak-stack/registry/clamav` and add opt-in durable malware scanning to Assets. Scanned uploads stay private until their verified bytes pass scanning.
- Replace deprecated MeloTTS synthesis with ElevenLabs Flash v2.5 through Cloudflare AI Gateway. The six supported languages and MP3 response are unchanged. Synthesis requires Cloudflare AI Gateway Unified Billing credits; transcription still uses Whisper.

## 0.10.14

### Patch Changes

- Render notification destinations as native links and improve keyboard focus outlines in the notification menu.

## 0.10.13

### Patch Changes

- Add a reusable support dialog with a message, optional screenshot attachments, and a host-owned delivery callback.

  Share support schemas, multipart limits, and screenshot handling with host APIs.

## 0.10.12

### Patch Changes

- Place table search alongside the menubar on wider screens, show an icon-only Filters trigger on mobile, and keep internal scroll targets clear of sticky column headers.

  Match the menubar border and shadow to the search input.

- Allow virtualized tables to use page scrolling instead of an internal vertical viewport.

  Keep list-cell menus from locking page scrolling and disturbing virtualized rows.

- Keep table toolbar menus non-modal so opening them does not lock page scrolling.
- Add opt-in DataTable row virtualization for large flat tables.
- Make pagination opt-in. Paginated tables default to 100 rows and offer page sizes of 20, 50, and 100.

  Automatically virtualize tables with at least 100 displayed rows unless `virtualization` is set to `false`.

- Virtualize expanded group rows, place the internal scrollbar below the header, and keep the bottom divider attached to the sticky header.

## 0.10.11

### Patch Changes

- Use a compact square button for Data Table group actions and align it with the row action buttons, with a small inset from the right edge.

## 0.10.10

### Patch Changes

- Use the six-dot Grip icon for the App Switcher trigger, matching Kokobi’s original product switcher.

## 0.10.9

### Patch Changes

- e2a62f9: Keep data table group headers fixed across the visible table width during horizontal scrolling, with the label on the left and the count and action menu on the right.

  Center the built-in table loading indicator within the visible table width, even when the columns overflow.

## 0.10.8

### Patch Changes

- Decode UTF-8 Cloudflare city headers at analytics ingestion so accented and non-Latin city names are recorded correctly.

## 0.10.7

### Patch Changes

- cdd33b2: Anchor email element settings to the right of the full canvas at the selected element's height, and reopen settings when clicking an already-selected text element.

## 0.10.6

### Patch Changes

- 7419de4: Use styled Select controls for email editor fonts, alignment, button destinations and code variables.
- e9a5d41: Add native rich-text and email editors with inline formatting, variable chips, accessible element reordering and host-owned preview integration. Add versioned Effect document schemas, variable validation and shared HTML/plain-text email rendering without an external editor or drag library.
- 5fbc467: Replace Motion in AnimatedList, PresenceTransition, AutoHeight and AnimatedNumber with shared native KrakMotion internals. Preserve controlled reordering, keyboard access, keyed child state and reduced-motion support without an external animation dependency.
- f551df9: Add opt-in second and millisecond precision to TimePicker, including typed entry, scrolling columns, inclusive bounds, and localized validation. Existing minute precision and minute-only helpers remain unchanged.
- 211fe58: Use styled Select and DropdownMenu controls in the rich-text toolbar, preserving editor selection and focus for block formatting and variable insertion.

  Keep link removal alongside link editing rather than as a separate toolbar button.

- 5b03f18: Fix native reordering for variable-height items so tall elements can reach either end of a bounded list.

## 0.10.5

### Patch Changes

- Place gallery tags below the card name, before the description. Keep selection and drag controls above the name.

## 0.10.4

### Patch Changes

- Improve DataTable galleries with multiple tag columns, optional lazy-loaded cover images, and an initial view setting that respects saved preferences. Custom tag renderers no longer receive an extra badge wrapper. Existing single-tag configurations remain supported.
- 852280e: Update effect-form to 1.1.1 so date-only changes enable Save and unsaved-change detection.

## 0.10.3

### Patch Changes

- 098424e: Expose optional ThemeSwitcher trigger and portalled menu class hooks. Preserve default appearance, localized choices, keyboard interactions and theme persistence; consumers own custom colors and selected-state styling.

## 0.10.2

### Patch Changes

- 91114c4: Expose optional grouped DataTable styling hooks, including portalled menus, submenus, filter selects, page-size popups, feedback and gallery layouts. Add AppBrand part classes and stable slots, Pagination root/popup classes, and select-field popup classes. Preserve existing defaults and interaction/data behavior.

## 0.10.1

### Patch Changes

- 7bf29e1: Replace SecretValue with CopyValue, modeled on Kokobi's read-only copyable input. Values are visible by default; enable `secret` for reveal/hide and optional auto-hide. Add a borderless `variant="ghost"` with monospaced text and an icon-only copy button, and tighten spacing between actions.

  Migrate imports from `@krak-stack/registry/secret-value` to `@krak-stack/registry/copy-value`, rename `SecretValue` to `CopyValue`, and add `secret` to preserve masking. The shadcn registry item is now `@krak-stack/copy-value`. Include updated English/French documentation and previews.

- Add the server-only `docs/integrations` export and `docs-integrations` registry item for configurable English/French API, OAuth MCP, and webhook guides. Generate linked event summaries and grouped payload-field references directly from Effect schemas, including required/conditional fields, nested structures, and shared definitions, without raw schema dumps. Include reusable verification and delivery documentation for the KrakStack webhook sender, plus application-owned page overrides.
- 72bcef6: Keep the sidebar layout header pinned to the viewport during document overscroll without disabling native bounce. Preserve sidebar collapse offsets, document scrolling, and full-page layouts.

## 0.10.0

### Minor Changes

- Add Time Picker with independently scrolling hour and minute columns, default 12-hour AM/PM entry and optional 24-hour display. Keep values and bounds in canonical HH:mm format, support configurable minute steps and inclusive bounds, and provide accessible keyboard navigation, validation, clearing and styling hooks. Include English/French documentation and an interactive format preview.

## 0.9.0

### Minor Changes

- 5cc7796: Add Date Picker with localized calendar selection, typed date-only drafts, range constraints and accessible validation. Add Select With Custom Input with application-defined options that reveal a labeled text field. Both include styling hooks and English/French documentation and previews.
- 5cc7796: Add accessible Toast notifications built on the existing Base UI primitives, with provider-scoped state, external managers, actions, promise updates, six positions and English/French documentation and previews.

  Keep the toast viewport scrollable without flashing scrollbars during entry, exit or swipe animations.

  Expose typed Toast part classes, stable styling slots across the new controls, missing wrapper and portal class overrides, and a bilingual component styling guide. Preserve existing className targets and fix Phone Number Input's ignored input classes.

  Enforce the ITU E.164 15-digit phone-number limit, excluding extensions, and allow sidebar navigation rows to grow for wrapped labels.

## 0.8.2

### Patch Changes

- Move `motion` and `libphonenumber-js` from required dependencies to optional peers. Consumers only need to install them when using animation components or the phone-number input; notification-menu and unrelated component consumers no longer pull them in.

## 0.8.1

### Patch Changes

- Preserve native Space and Shift+Enter typing in the agent textarea instead of activating the reference popover trigger. Include regression coverage for plain text and reference queries.
- 09d03cc: Expose the notification menu through the browser-safe `@krak-stack/notifications/client` entry point using the optional registry peer. Keep one shared menu implementation. Constrain popover and notification content overflow, place archive actions inside notification cards, and show a labeled Archive all button beneath the tabs. Use the standard rounded trigger button.

## 0.8.0

### Minor Changes

- 9f63def: Add a restricted typed Cron Expression Editor with automatic spacing and per-field validation, and a numeric Phone Number Input with live formatting, protected calling codes and searchable countries. Include bilingual guides and interactive previews. Keep scheduling, phone verification and persistence application-owned.

## 0.7.0

### Minor Changes

- 8d543bf: Add Image Crop Editor and Timezone Select as standalone components with English/French guides and interactive previews. Timezone Select composes the existing Virtualized Combobox with a code-only continent prop (North America by default), local times, UTC offsets and browser-time comparisons. Existing registry entries remain unchanged.

## 0.6.0

### Minor Changes

- 5c9f4c2: Add Async Action Button, Unsaved Changes Guard, Danger Confirmation, Editable Text, Presence Transition, Auto Height, Animated List, and Animated Number as standalone components with bilingual documentation and reduced-motion-aware previews.

  Animated List includes controlled vertical drag reordering and accessible keyboard handles.

## 0.5.0

### Minor Changes

- b3cb799: Add App Switcher, Secret Value, Bulk List Input, Choice Cards, and Upload Attachment as standalone components with package exports and English/French documentation.

## 0.4.0

### Minor Changes

- 60ae40c: Add `MapMenuPresentation.Inline` alongside the default dialog presentation. Inline point and radius selection reuse the same search, red map and suggestion pins, stacked muted address details, current-location action, explicit confirmation, and retry feedback. Inline callers provide `onCancel` to restore host-owned drafts; dialog callers keep `open` and `onOpenChange` unchanged.

  Prevent Enter in location search from submitting a surrounding form and block confirmation while location acquisition is pending.

## 0.3.0

### Minor Changes

- 20be5ee: Replace the GoogleMap and GoogleMapPicker public entries with MapMenu at `@krak-stack/registry/map-menu` and `@krak-stack/map-menu` in the shadcn registry. Map rendering is now internal.

  Use the exported `MapMenuMode.Point` enum member for pinpoint-only selection without radius props, controls, circle or hint. `MapMenuMode.Radius` remains the default and retains radius confirmation. Rename picker types and styling slots to their MapMenu equivalents. Old public imports are removed without compatibility aliases.

- 4e746f4: Add a controlled GoogleMapPicker with responsive toolbar layout, floating suggestions, configurable radius presets, localized source notices and a yellow default confirmation action. Keep lookup and persistence host-owned. GoogleMap radius fitting waits for updated overlays to paint and cancels stale scheduled fits.

  The default confirmation colour uses KrakStack's `oklch(0.9247 0.0524 66.1732)` rather than Tailwind yellow.

- 86fc54f: Add a domain-neutral Stepper and optional StepperContent with controlled navigation, underline/labelled/segmented presentations, explicit completion/error states, bilingual defaults, and reduced-motion-aware directional slide transitions inside a stationary frame.

## 0.2.2

### Patch Changes

- Prevent virtualized combobox group headings from collapsing into options after asynchronous search results refresh.

## 0.2.1

### Patch Changes

- Keep the color picker panel full-width inside its popup, with even padding and a HEX value centered beneath it. Prevent react-colorful's injected styles from overriding panel, hue slider, and pointer dimensions.

## 0.2.0

### Minor Changes

- 777c616: Add a localized ColorPicker with HEX entry, a live swatch, and a color-selection popover.

## 0.1.61

### Patch Changes

- 9ea9e42: Sign the stable webhook-id header with the timestamp and raw body, and use it automatically for transactional receiver deduplication. Remove the receiver eventId extraction callback. This changes the signature protocol; senders and receivers must upgrade together. Legacy timestamp/body signatures are rejected.

- 7fcaf6f: Add WebhooksReceiver with HMAC verification, timestamp checks, schema validation, and transactional receipt deduplication. Receiver-only applications migrate only receipt storage and do not start outbound workers.
- 9ea9e42: Add `@krak-stack/registry/webhooks/client` with a shared delivery activity table, failed-attempt status, retry details, JSON inspection, localized labels, and application-owned links.

## 0.1.60

### Patch Changes

- Add durable server-event subscriptions and JSON snapshot normalization to Events.
- Export reusable Webhooks with protected delivery, durable retries, endpoint names, sanitized errors, tenant-scoped statistics, and paginated delivery history.
- Support icons and icon styling in data-table reference cells.
- Merge the error component's homepage link classes with `cn` so its outline border is visible instead of being overridden by the base transparent border.

## 0.1.59

### Patch Changes

- Export reusable Cloudflare AI Gateway speech-to-text and text-to-speech services from `@krak-stack/registry/speech`, with schemas and an optional host-authenticated HTTP API contract.

## 0.1.58

### Patch Changes

- Replace the audit table's custom Action menu with the shared Action multi-select filter, populated from the application's full localized action catalog. Preserve legacy eventName links and migrate edits to shared filter state. Execute action, UTC date-range, actor/target text, and method filters on the server before pagination, sharing the same service-, organization-, and category-scoped predicate with the total count. Validate supported field/kind combinations and method values, and escape literal text searches.
- Give the data table View menu a localized heading and separator, matching the other toolbar menus.

## 0.1.57

### Patch Changes

- Add logical `fields` to data-table columns for independent search, sorting, filtering, and separate CSV/JSON fields while keeping combined cells. Built-in exports default to all filtered, sorted loaded rows; use `scope: "currentPage"` for the current page.

  Add typed column filters with text operators, numeric/UTC date ranges, boolean choices, and multi-select values. Share filter state between toolbar and column headers, including logical-field submenus, active indicators, and scoped clearing. Preserve validated filters in router, JSON, and HTTP query state. Server pagination and fetching unloaded exports remain application-owned.

  Support stable `filterValueGetter` values, searchable option lists, application-owned count badges, and wider filter menus. Put Selected bulk actions first in the menubar and give Sort by and Filters consistent popup headings and separators.

- 4d7f3c2: Use Effect CSV for DataTable downloads, including correct escaping of carriage returns and empty single-column records.

## 0.1.56

### Patch Changes

- Upgrade to Effect 4.1.0 and use Effect crypto services for UUIDv7 entity IDs, hashing, and secure capability generation. Preserve existing deterministic fingerprints and random upload capability tokens.
- d3000ed: Use exact matching for documentation sidebar links so Introduction is only highlighted on its own page.

## 0.1.55

### Patch Changes

- 9ec74fb: Default the activity history dateTime column to America/New_York, expose a timeZone override, and use Activity history titles in English and French.

  Display event-time OpenTelemetry user.full_name, user.name, user.email and user.id attributes in activity history without resolving or linking Auth profiles. Preserve those trusted server annotations for audit events, while omitting them from analytics. Remove the separate actors prop.

  Replace Events.listAudit / ListAudit with Events.list / ListEvents and require an explicit audit or analytics category. Preserve server pagination and service/tenant isolation; audit results remain restricted to server events.

  Support an optional exact eventName filter, combined with category and search before counting and pagination.

  Add an Action dropdown with a filter icon as the first toolbar menu in controlled AuditLogTable instances. Accept an application-owned events catalog of { value, label } options, use the labels in both the dropdown and Action column, and include All actions to clear the selection. Reset pagination when the event changes and preserve it across table query updates. Export EventQuery and EventQueryStandard for shared table and route state.

  Display recorded target names with type and ID as secondary text. For older events whose target name is missing or duplicates the ID, show the target type above the ID instead. Target names remain event-time snapshots, not current entity lookups.

  Migration required: replace Events.listAudit with Events.list({ ...query, organizationId, category: "audit" }), replace ListAudit with ListEvents, remove AuditActor/actors wiring, and use EventQuery / EventQueryStandard through API, client, and route query state to preserve eventName. Populate events with the full application event catalog and localized labels. Existing events are not backfilled.

## 0.1.54

### Patch Changes

- Emit newly persisted server events through `Otlp.event` as well as SQL, preserving enriched attributes, event IDs, timestamps, and trace context in the application event scope. Duplicate retries and conflicts do not emit again. OTLP delivery remains best effort and is not atomic with an outer application transaction.
- Export server events when SQL persistence is not configured; `inserted: false` then means no database row was written, not that telemetry was suppressed.

- Add `TrackingNotice` with English/French defaults, optional copy overrides, a custom privacy-policy link, and persistent analytics preferences. Import it from `@krak-stack/registry/events/tracking-notice`.
- Require consent by default for BrowserEvents and BrowserWebVitals. Remember choices for 180 days, honor DNT/GPC, and invalidate unsent events after withdrawal. Existing consumers must mount the notice or explicitly configure `requireConsent: false`.
- Add optional server consent enforcement through `Events.layerWith({ requireConsent: true })`, while preserving necessary audit recording. Keep essential browser error reporting independent, with sanitized messages and stack locations.
- Collect Web Vitals only when consent predates navigation; withdrawal disables it for the rest of the document. Already-started exports, including retries, may finish after withdrawal.
- Reorganize Events and OpenTelemetry documentation around setup and practical examples.

## 0.1.53

### Patch Changes

- Use Effect Crypto for secret-salted SHA-256 visitor IDs and generated UUIDv7 event and visit IDs. Applications must provide a platform Crypto layer alongside Otlp. The versioned visitor derivation changes IDs from the previous HMAC algorithm.

  Replace the Events layer factories with default `Events.layer` / `Events.baseLayer` values and partial `Events.layerWith(options)` / `Events.baseLayerWith(options)` overrides. Missing secret and origin options read server-only `APP_SECRET` and the origin of `VITE_SITE_URL`; explicit values skip their environment lookup. Geolocation remains opt-in. Migrate existing `Events.layer(options)` and `Events.baseLayer(options)` calls to their With counterparts.

## 0.1.52

### Patch Changes

- Replace AuditLogTable's profile resolver callbacks with an application-supplied `actors` list and export `AuditActor`. Match responsible actors by type and ID and resolve user impersonators from the same list. Use neutral labels for unavailable profiles so loading or partial member lists do not misidentify users as former members.
- Add `Events.listAudit` using the shared Query schema for organization-scoped pagination, filtering, and sorting. Return unchanged OTLP EventLogRecord values in the standard paginated response. Export a bilingual AuditLogTable from `events/client` with application-owned live member profiles, standard query state, and the shared KrakStack locale.

  Include audit queries and the table in the Events registry item and documentation. Include the opt-in Browser Web Vitals layer and its documentation in the OpenTelemetry registry item, without changing package subpath imports.

  Present audit history in five columns: Time, Action, Target, Actor, and Method. Separate the responsible user or organization from request authentication. Resolve current profiles in the application, while retaining key identities, historical roles, and target types in unchanged log records. Include localized labels and safe identity fallbacks.

  Define principal attribution as `app.actor.type/id`, authentication as `app.auth.method` and API-key identity as `app.auth.credential.id`. Method displays User session, API Key, or Unknown from verified authentication only, without interpreting agent, channel, or user-agent metadata. Protect auth annotations from browser claims. Document the application vocabulary and its relationship to OTel and OCSF.

  Retain the verified impersonator ID as `app.auth.impersonator.id` while keeping the effective user as Actor. Show localized impersonation attribution in the Actor cell, resolving profiles from the application-provided actors list and falling back to the retained ID when a profile is unavailable. Never infer membership status from a missing profile or change Method during impersonation.

- Add a `reference` table column and reusable `DataTableReferenceCell` for an image beside stacked primary/secondary text, such as a user's name and email. Include configurable circle/square images, initials/image-error fallbacks, and readable search, sorting, and exports without exposing image URLs.
- Require a typed `target: { id, name, type }` on audit events and generate an event UUID when `eventId` is omitted. Persist historical `user.roles`, but exclude user display names/photos from recorded events so applications can resolve current profiles by actor ID. Browser claims cannot override auth-owned attribution. Existing audit callers must supply a target; explicit IDs retain retry deduplication.

## 0.1.51

### Patch Changes

- 0e67ce7: Add application events, server audit recording, and cookieless browser analytics through the OTLP/HTTP JSON logs endpoint.
  - Install: `service-events`, or the `@krak-stack/registry/events`, `/events/browser`, and `/events/migrations` exports.
  - Default OTLP: forward analytics to your telemetry backend; use `Otlp.event` for server telemetry.
  - Optional SQL: PostgreSQL/SQLite persistence for in-app queries, visit timelines, and transactional audit records. `Events.track` requires SQL and supports verified actor context.
  - Browser: `BrowserEvents` provides event/page tracking, automatic SPA views, DNT/GPC support, and path sanitization.
  - Enrichment: trusted Cloudflare/custom geolocation and daily visitor IDs, without browser storage or automatic raw IP storage.
  - Web Vitals: a separate `BrowserWebVitals` layer reuses the browser event exporter, respects DNT/GPC, and keeps `web-vitals` out of base browser imports.
  - Dependencies: Bowser and Web Vitals are regular package dependencies, so package consumers do not need to declare them separately.
  - Composition: `BrowserEvents` and `BrowserWebVitals` consume `BrowserOtlp`; server-side `Events` and `HttpApiOtlp` consume `Otlp`. Browser event export is enabled by default, batching is shared, and `Events.ingestionLayer` connects HTTP ingestion to application recording.

  SQL is authoritative for persisted events; collector forwarding is best effort. Audit classification provides an application audit trail, not immutable archival storage or a compliance guarantee.

## 0.1.50

### Patch Changes

- Render configured empty groups and their actions in DataTable table and gallery views even when no resource rows exist. Preserve loading, error, and normal empty states when no groups are available.
- Persist Group by selections alongside column and view preferences, including explicitly cleared grouping. Keep existing saved preferences compatible and use the initial grouping when no grouping preference has been saved.

## 0.1.49

### Patch Changes

- e026d8d: Fix silent form submission failures in `SubmitError`, including typed HTTP errors such as `Forbidden` whose messages are empty.
  - Display a non-empty server or domain error message first, when available.
  - Otherwise, display an English or French message for recognized HTTP errors, then a generic failure message if no useful message or recognized status is available.
  - Use localized HTTP status messages instead of raw HTTP-client diagnostics for recognized statuses.
  - Support the provider locale and explicit `locale` and `messages` overrides.
  - Continue displaying schema validation errors beside their fields rather than in the submission error display.

## 0.1.48

### Patch Changes

- Fix Effect Form image previews for newly selected and replacement files. Use full-width image attachment rows with consistently sized, bordered previews, truncated filenames, compact file type and size metadata, and replace/delete actions aligned to the right. Replace the refresh icon with upload icons for changing images and files.

## 0.1.47

### Patch Changes

- Display language names in their native language in the UI language switcher so users can recognize their language regardless of the active UI locale. Editing-locale selectors continue to use translated language names.

## 0.1.46

### Patch Changes

- Highlight sidebar sections on nested routes using TanStack Router's built-in link matching. Add an exact option for overview and index links that should only highlight their own page. Ignore search parameters when determining active links.

## 0.1.45

### Patch Changes

- Support initial hidden columns through `DataTable.initialState.columnVisibility`, with saved user preferences taking precedence. Improve list columns with primary item actions, item menus for nonempty lists, responsive dropdowns, and truncated labels. Consolidate the column-type examples into one kitchen-sink preview.

- Preserve decoded pagination defaults in QueryStandard. Use TanStack Router's stripSearchParams({ page: 0, pageSize: 20 }) search middleware on the root route to omit defaults from URLs without making validated search state optional.
