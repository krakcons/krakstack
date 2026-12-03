---
slug: theme-switcher
path: /docs/theme-switcher
title: Theme Switcher
description: Switch between light, dark, and system themes.
order: 4
locale: en
section: components
type: reference
---

# Theme Switcher

Use `ThemeSwitcher` with a controlled `value` and `onChange`. Wrap your TanStack Router app with `ThemeProvider` and use `useTheme` to connect the switcher to it. The provider persists the choice in `localStorage`, applies the effective theme to the document, and uses `ScriptOnce` to avoid a flash of the wrong theme at startup.

In Effect UI HTML, handle `ThemeChanged` in the host. The HTML switcher does not write to storage or set a document theme; the host owns those effects.

The preview changes only the control’s selection, not this site’s theme. Customize the trigger with `className` and the portalled menu with `contentClassName`. English and French labels follow `KrakstackProvider` unless overridden.
