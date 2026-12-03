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

This component is React-only. For HTML, follow the
[Effect UI form guide](https://github.com/Effect-TS/effect/tree/main/ai-docs/src/90_ui/06_forms)
and use `Validation` from `effect/ui` directly.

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
