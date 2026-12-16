# Asset Table

`AssetTable` displays names, MIME types, sizes, and timestamps. To use the authenticated API, pass `runtime` and `access` in React, or provide `assetLibraryLayer` and pass `access` in Effect UI HTML. See [Assets](/docs/assets) for setup.

With `create` permission, drop files anywhere on the table or use the **Upload** button. Either way, review the files and confirm before uploading.

For a table without HTTP, pass `assets` with `id`, `name`, `mimeType`, `byteSize`, `createdAt`, and `updatedAt`. Timestamps are `Date` values. Search, sorting, and pagination operate on the loaded rows in either mode.

Pass `status` to show loading, errors, or a custom empty message.

## Row actions

Set `url` on a row to enable Download and Copy link. The Name column shows a thumbnail beside the filename for image files with a valid URL. For other files, or if the image fails to load, it shows the File Picker’s file-type icon beside the filename. A row without a URL has no built-in actions.

Use an absolute HTTP(S) URL or a path relative to the site root. Copy link turns a root-relative path into an absolute link. If clipboard access fails, the dialog shows a selectable link.

In React, `onDownload` and `onCopyLink` override the built-ins. In Effect UI HTML, list an action in `actions` to handle it via `ActionRequested` instead. Overrides can also enable an action without a URL. Use a download override if you need a separate attachment endpoint, such as for a cross-origin file served inline.

On a connected table, **Edit** lets users with `update` permission rename an asset without changing its file or URL. Upload, replace, and delete are also permission-gated. To override these row actions or handle them with supplied rows, use `onEdit`, `onReplace`, `onDelete`, and `onDeleteSelected` in React, or `actions`, `bulkDelete`, and the corresponding events in Effect UI HTML.

The app owns permissions. When you supply rows, pass only metadata the current user is allowed to see. Set `url` to a stable endpoint that enforces access on every request, not to an expiring signed URL.
