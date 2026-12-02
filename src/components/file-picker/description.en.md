---
slug: file-picker
path: /docs/file-picker
title: File Picker
description: Choose one or more files with a file dialog or by drag and drop.
order: 4
locale: en
section: components
type: reference
updatedAt: "2026-12-02"
---

# File Picker

`FilePicker` is a controlled file input that works without a form library. The user can choose a file from the system dialog or drop it onto the picker. Pass the selected `file` back to the component to show its name, type and size. Set `canClear` to show a removal action for a single file.

## Multiple files and image previews

For multiple selection, pass `multiple`, `files`, and `onFilesChange`. New selections are added to the list, and each file can be removed individually. Use the controlled list when building an upload request; the native input resets after each multiple selection.

For a single image, pass `image={{ alt, width, height, src }}`. The optional `src` can display a saved image until the user chooses a new file.

## Validation and language

`accept` guides the native file dialog; it does not validate a file, and users can also drop files. Validate the size and type in the host application and on the server. The picker never starts an upload.

English and French labels follow `KrakstackProvider` unless you pass `locale`. Use locale-keyed `messages` to customize the action labels.
