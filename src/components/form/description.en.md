---
slug: form
path: /docs/form
title: "Form"
description: "A TanStack Form setup with reusable field wrappers, compact and searchable selects, file inputs, submit state, and dirty-navigation blocking."
order: 4
locale: en
section: components
type: reference
---

# Form

## Overview

`form` creates an application form hook with reusable field components for common admin and product workflows. It standardizes labels, descriptions, validation messages, submit state, file inputs, image inputs, and dirty-navigation protection. Built-in labels are stored in the component file and can be overridden with message props on the relevant field or form component.

Set the active locale once with `KrakstackProvider`; pass `locale` directly only when a component needs an override. Message overrides are keyed by arbitrary locale strings, so additional languages can be supplied with `messages={{ es: { ... } }}`. Exact locale keys such as `es-MX` take precedence over base keys such as `es`; English is the final fallback.

## Features

- Typed `useAppForm` hook built on TanStack Form
- Text, textarea, select, multi-select, checkbox, file, image, and key/value fields
- Field wrappers for grouped form sections
- Submit button wired to form submission state
- Dirty-navigation confirmation through TanStack Router
- In-file English and French defaults with override props

## Detailed example

```tsx
const form = useAppForm({
  defaultValues: { name: "Ada" },
  onSubmit: async ({ value }) => save(value),
});

<form.AppForm>
  <form.AppField name="name">
    {(field) => <field.TextField label="Name" />}
  </form.AppField>
  <form.SubmitButton locale={locale} messages={{ [locale]: { submit: "Save" } }} />
</form.AppForm>
```

## Effect UI HTML

Import `Form` and `SubmitForm` from `@krak-stack/registry/form/html`. Describe
groups and fields in `props.groups` and wrap the initial values with
`Redacted.make`. Provide a Standard Schema validator and a save effect with
`SubmitForm.layerFromSchema`. The effect receives decoded values. The first
segment of a validation issue’s path selects a field; unmatched issues appear
at form level. Give every field a unique top-level name.

Validation runs on submit. Controls are disabled while validating or saving.
A failed save retains the draft. Use `showReset` to reset to the saved
baseline, `protectBeforeUnload` for the browser’s native unload prompt, and
`DirtyChanged` and `Saved` events to coordinate router navigation or close a
dialog. The form does not intercept router transitions.

HTML uses native file inputs, a native single select, and checkbox groups for
multiple selection, with optional local filtering. It does not expose the
React hook, remote or virtualized search, file-picker callbacks, or React slots.
A cleared file is `undefined`; a cleared image is `null`. Validate file size
and content separately: `accept` is a hint. Mount a fresh keyed form when
switching records.

## File Selection Side Effects

`FileField` accepts `onFileChange` when selecting a file needs to update adjacent UI, upload metadata, or derived form state before submit.

```tsx
<form.AppField name="attachment">
  {(field) => (
    <field.FileField
      accept=".pdf,.txt"
      label="Attachment"
      onFileChange={(file) => setSelectedFile(file || null)}
    />
  )}
</form.AppField>
```
