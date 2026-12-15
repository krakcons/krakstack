---
"@krak-stack/assets": patch
---

Add `uploadMode="inline"` to React and Effect UI HTML AssetInput so callers can render the upload flow inside their own dialog.

React and Effect UI HTML AssetInput and AssetTable also accept `dialogCloseIcon` to place the dismiss control in the top-right corner.

Add an upload icon to the AssetInput upload trigger in both renderers.

Allow ZIP archives, including Apple Health exports, in the general Assets uploader and store them without document extraction.
