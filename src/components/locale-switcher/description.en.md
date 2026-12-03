---
slug: locale-switcher
path: /docs/locale-switcher
title: Locale Switcher
description: Let users change the language of the application interface.
order: 4
locale: en
section: components
type: reference
---

# Locale Switcher

`LocaleSwitcher` renders a language menu without depending on an i18n library. Set `locale` and `locales` explicitly or through `KrakstackProvider`, then use `onLocaleChange` to update routing or application preferences.

Keep each language name in that language (`English`, `Français`, `Español`) in every message override. The trigger and menu title use the active interface language.
