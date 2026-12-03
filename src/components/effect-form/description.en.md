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

This component is React-only. For HTML, follow the
[Effect UI form guide](https://github.com/Effect-TS/effect/tree/main/ai-docs/src/90_ui/06_forms)
and use `Validation` from `effect/ui` directly.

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
