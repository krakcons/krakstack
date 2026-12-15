# @krak-stack/assets

## 0.1.12

### Patch Changes

- Use a published npm version range for KrakStack Registry instead of a workspace specifier, so consumers no longer need a Registry override.

  Use the npm release of Distilled S3 (`1.0.0-rc.24`) instead of a snapshot URL. Applications that provide credentials through `@distilled.cloud/aws` should use the matching `1.0.0-rc.24` release.

## 0.1.11

### Patch Changes

- c01d65d: Add `uploadMode="inline"` to React and Effect UI HTML AssetInput so callers can render the upload flow inside their own dialog.

  React and Effect UI HTML AssetInput and AssetTable also accept `dialogCloseIcon` to place the dismiss control in the top-right corner.

  Add an upload icon to the AssetInput upload trigger in both renderers.

  Allow ZIP archives, including Apple Health exports, in the general Assets uploader and store them without document extraction.

- Add FileInput-style `accept` to React and Effect UI HTML AssetInput and `uploadAccept` to the Assets server layers. Projects can use the same value on both sides to restrict built-in upload types.

## 0.1.10

### Patch Changes

- Use Distilled Cloud's S3 client directly so Assets no longer needs Bun. Keep `S3_BUCKET` and replace `Layer.provide(S3Service.layer)` with an application-owned layer providing Distilled Cloud S3 credentials, an Effect HTTP client, and an endpoint for non-AWS storage. AWS `fromEnv()` and Cloudflare `R2.layerS3()` are supported choices.

## 0.1.9

### Patch Changes

- Use stock EffectCN Calendar, Menubar, Combobox, Dialog, and Toast APIs in HTML components so consumers no longer need KrakStack-specific primitive extensions.
- Updated dependencies
- Updated dependencies
  - @krak-stack/registry@0.11.23

## 0.1.8

### Patch Changes

- Keep Asset Table selection controls visible during loading, refresh, and deletion.
  Hide the Data Table bulk actions menu when no rows are selected.
- Connected Assets uploads work with either Assets layer. Show file verification first, and show the malware check only when the server reports it. Keep publishing gated on verification and any required malware scan. UploadAttachment continues to support a separate Processing state.

  Stream connected upload progress over Server-Sent Events instead of polling from the browser.

  Use the server’s supported file types in the connected upload picker, and reject unsupported dropped files before starting an upload.
- Updated dependencies
- Updated dependencies
- Updated dependencies
  - @krak-stack/registry@0.11.11

## 0.1.7

### Patch Changes

- Share asset library query wiring across React and Effect UI HTML. React reads query snapshots directly while preserving the existing asset library API and refreshing the list after publish or delete.
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
  - @krak-stack/registry@0.11.10

## 0.1.6

### Patch Changes

- bac7f20: Keep keyboard focus visible on attachment action buttons without outlining the surrounding attachment or clipping the ring in scrolling lists.
- bac7f20: Refresh managed image thumbnails after an asset is replaced without changing its shared link. Show image thumbnails in selected Asset Input attachments.

  Show local image thumbnails in the upload dialog, both before upload and during progress.
- bac7f20: Add an optional Upload button trigger to Asset Input that opens the dialog with no files staged.

  Keep the staged files and upload progress visible until the dialog finishes closing, while still cancelling active uploads immediately.
- bac7f20: Keep the asset upload dialog within the viewport and scroll vertically without a horizontal scrollbar in React and Effect UI HTML.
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
- Updated dependencies [bac7f20]
- Updated dependencies [bac7f20]
- Updated dependencies [386a549]
- Updated dependencies [bac7f20]
- Updated dependencies [386a549]
- Updated dependencies [bac7f20]
- Updated dependencies [386a549]
- Updated dependencies [386a549]
- Updated dependencies [386a549]
- Updated dependencies [bac7f20]
- Updated dependencies [386a549]
- Updated dependencies [504c0e3]
  - @krak-stack/registry@0.11.9

## 0.1.5

### Patch Changes

- Updated dependencies [638519a]
- Updated dependencies [74bceea]
- Updated dependencies [82519d5]
- Updated dependencies [b1871af]
- Updated dependencies [9f769d7]
- Updated dependencies [82519d5]
- Updated dependencies [6b8496b]
- Updated dependencies [9f769d7]
- Updated dependencies [be41f07]
- Updated dependencies [805d5bd]
- Updated dependencies [294ec12]
- Updated dependencies [247eb93]
- Updated dependencies [9f769d7]
- Updated dependencies [9f769d7]
- Updated dependencies [f382af2]
- Updated dependencies [247eb93]
- Updated dependencies [2aeb055]
  - @krak-stack/registry@0.11.0

## 0.1.4

### Patch Changes

- Export a standalone Effect ClamAV client at `@krak-stack/registry/clamav` and add opt-in durable malware scanning to Assets. Scanned uploads stay private until their verified bytes pass scanning.
- Updated dependencies
- Updated dependencies
  - @krak-stack/registry@0.10.15

## 0.1.3

### Patch Changes

- Upgrade to Effect 4.1.0 and use Effect crypto services for UUIDv7 entity IDs, hashing, and secure capability generation. Preserve existing deterministic fingerprints and random upload capability tokens.
- Updated dependencies
- Updated dependencies [d3000ed]
  - @krak-stack/registry@0.1.56

## 0.1.2

### Patch Changes

- 399f545: Update the registry dependency to 0.1.50 for empty group rendering and persisted grouping preferences.
- Update the registry dependency to 0.1.53, including the latest Events configuration and Effect Crypto integration.
- 1d3433d: Update the registry dependency to 0.1.46.
- Updated dependencies
  - @krak-stack/registry@0.1.53
