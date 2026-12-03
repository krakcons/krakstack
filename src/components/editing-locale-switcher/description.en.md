---
slug: editing-locale-switcher
path: /docs/editing-locale-switcher
title: Editing Locale Switcher
description: Choose which language to edit in a multilingual form.
order: 4
locale: en
section: components
type: reference
---

# Editing Locale Switcher

Use `EditingLocaleSwitcher` when the language being edited can differ from the interface language. Use `value` and `onValueChange` to select the entry in your translation map. The control does not change the application’s language or modify saved content.

Use `KrakstackProvider` or pass `locale` and `locales` directly. The editing-language options may be translated into the interface language. Add locale-keyed `messages` for custom labels or additional languages.
