# Asset Input

`AssetInput` lets users create a new asset or select an existing one. To use the authenticated API, pass `runtime` and `access` in React, or provide `assetLibraryLayer` and pass `access` in Effect UI HTML. See [Assets](/docs/assets) for setup. The host still owns `value` and handles `onChange` or `Changed` and `Published`.

For a picker without HTTP, pass `assets` containing `id`, `name`, and `mimeType`. Clearing a single selection in React reports an empty string.

Set `kind` to `image`, `video`, `caption`, or `document` to filter the picker and reject mismatched files before uploading. Captions are WebVTT files; documents are files that are not images, videos, or captions. This is a UI check, not a substitute for server-side validation.

Pass `uploader` to enable drag-and-drop and **Choose file**. Picking files opens a dialog for confirmation and progress. After upload, click **Close** to dismiss it. In a selection field, uploading selects the file; the user still saves the form separately. **Choose asset** opens the searchable library. Removing the selected attachment clears the field without deleting the stored asset.

After publication, `onChange` receives the new ID. Use `uploader.onPublished` to refresh `assets`. The preview simulates publication without sending files.

Set `uploadTrigger="button"` to show an **Upload** button instead of the inline drop zone. The button opens the dialog with no files selected.

Set `uploadMode="inline"` to keep file selection, confirmation, and upload progress inside `AssetInput` without opening a dialog. Use it on a page or inside a dialog you manage. This mode ignores `uploadTrigger`.

Use `accept=".zip,application/pdf"` to restrict which files can be selected. Set the same `uploadAccept` value on the server’s Assets layer to enforce it for direct uploads. A project can narrow the built-in upload types, but cannot add unsupported types this way.

Set `multiple` to enable **Choose assets** and batch uploads. In multiple mode, `value` and `onChange` use arrays of asset IDs. The field stays available so users can add more files or assets. Omit `assets`, `value`, and `onChange` for an upload-only field. Omit `uploader` for selection only, or pass a custom control as `uploadAction`.

## Custom upload callbacks

In Effect UI HTML, provide `assetUploadLayer({ upload, publish })` at the component boundary. Handle `Changed` to update the controlled selection and `Published` to add the new asset to the library and select its ID. React keeps its existing `onChange` and `uploader.onPublished` callbacks.

`upload(file, { signal, onProgress })` transfers the file and returns the context for `publish(context, signal)`. Report progress only if the transport measures it. `publish` returns `{ status: "published", assetId }` or `{ status: "rejected", message }` with a safe, localized message. Throw on a retryable error. Publication retries reuse the context without retransferring the file, so make publication idempotent.

Cancelling stops the client operation. It does not roll back publication or stop a scan already queued on the server.
