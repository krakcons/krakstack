---
slug: asset-input
path: /docs/asset-input
title: Asset Input
description: Create a new asset or select one from the library.
order: 23
locale: en
section: assets
type: reference
createdAt: "2026-12-05"
updatedAt: "2026-12-05"
---

# Asset Input

`AssetInput` lets users create a new asset or select an existing one. Pass records containing `id`, `name`, and `mimeType`, the selected ID as `value`, and `onChange` to receive the next ID. Clearing the selection reports an empty string.

Set `kind` to `image`, `video`, `caption`, or `document` to filter by MIME type. Captions are `text/vtt`; documents are files that are not images, videos, or captions. This filter is not upload validation.

Pass `uploader` to enable drag-and-drop and **Choose file**. Picking files opens a dialog for confirmation and progress. After upload, click **Close** to dismiss it. In a selection field, uploading selects the file; the user still saves the form separately. **Choose asset** opens the searchable library. Removing the selected attachment clears the field without deleting the stored asset.

After publication, `onChange` receives the new ID. Use `uploader.onPublished` to refresh `assets`. The preview simulates publication without sending files.

Set `multiple` to enable **Choose assets** and batch uploads. In multiple mode, `value` and `onChange` use arrays of asset IDs. The field stays available so users can add more files or assets. Omit `assets`, `value`, and `onChange` for an upload-only field. Omit `uploader` for selection only, or pass a custom control as `uploadAction`.

## Upload callbacks

In Effect UI HTML, provide `assetUploadLayer({ upload, publish })` at the component boundary. Handle `Changed` to update the controlled selection and `Published` to add the new asset to the library and select its ID. React keeps its existing `onChange` and `uploader.onPublished` callbacks.

`upload(file, { signal, onProgress })` transfers the file and returns the context for `publish(context, signal)`. Report progress only if the transport measures it. `publish` returns `{ status: "published", assetId }` or `{ status: "rejected", message }` with a safe, localized message. Throw on a retryable error. Publication retries reuse the context without retransferring the file, so make publication idempotent.

Cancelling stops the client operation. It does not roll back publication or stop a scan already queued on the server.
