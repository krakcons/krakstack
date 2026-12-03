---
slug: effect-form
path: /docs/effect-form
title: "Effect Form"
description: "Reusable Effect Form fields, submission state, localized HTTP errors with failure fallbacks, grouping, file inputs, and dirty-navigation blocking."
order: 4
locale: en
section: components
type: reference
---

# Effect Form

## Effect UI HTML

Use `EffectForm` from `@krak-stack/registry/effect-form/html` and provide
`layerFromEffectSchema(schema, save)`. The schema validates and decodes the
draft before the save effect runs. The form starts with submission disabled
until the draft changes; a successful save establishes a new baseline. Set
`dirtyOnly: false` to allow submitting unchanged initial values.

HTML uses the [`Form` field contract](/docs/form), not React’s `FormBuilder`,
Atoms, or React field adapters. It validates on submit, uses native controls
and local search, and reports a generic save failure unless the host supplies
a display-safe `formatError`. It does not automatically localize HTTP statuses.

## Overview

`effect-form` provides reusable field components for `@lucas-barake/effect-form-react`. It includes schema-backed fields, submission errors and state, grouped fields, revert actions, and form-owned dirty-navigation blocking. Built-in English and French labels can be read or overridden with `effectFormMessages`.

Set the active locale once with `KrakstackProvider`; pass `locale` directly only when a component needs an override. Message overrides are keyed by arbitrary locale strings, so additional languages can be supplied with `messages={{ es: { ... } }}`. Exact locale keys such as `es-MX` take precedence over base keys such as `es`; English is the final fallback.

## Available Fields

- `TextField` and `NameField` — string inputs, with a standard localized name variant
- `TextAreaField`, `DescriptionField`, and `NullableTextAreaField` — required and nullable multiline values
- `CheckboxField` — boolean values
- `SelectField` and `FolderField` — single string selection
- `MultiSelectField` and `NullableMultiSelectField` — array and nullable array selection
- `SearchableSelectField` and `SingleSearchableSelectField` — virtualized searchable multiple and single selection
- `KeyValueField` and `NullableKeyValueField` — record editors
- `FileField` — clearable native `File` values through the shared `FilePicker`
- `ImageField` — local file and persisted URL image values with previews
- `RevertButton` — restores a string field to its original value

## Form Helpers

- `FieldWrapper` groups related fields with a legend and optional locale badge
- `SubmitButton` observes dirty, changed-since-submit, and waiting state
- `SubmitError` and `ErrorMessage` present typed failures
- `BlockNavigation` observes the form and guards unsaved navigation

## Detailed example

```tsx
const builder = FormBuilder.empty.addField("name", Schema.String);

const form = FormReact.make(builder, {
  fields: { name: TextField },
  onSubmit: (_, { decoded }) => save(decoded),
});

<form.Initialize defaultValues={{ name: "" }}>
  <form.name label="Name" />
  <SubmitError result={submitResult} />
  <SubmitButton form={form} />
  <BlockNavigation form={form} />
</form.Initialize>
```
