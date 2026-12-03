---
slug: color-picker
path: /docs/color-picker
title: Color Picker
description: A HEX input with a live swatch and a visual color-selection popover.
order: 4
locale: en
section: components
type: reference
createdAt: "2026-11-05"
updatedAt: "2026-12-02"
---

# Color Picker

## Overview

Enter a HEX code or activate the swatch to open the browser’s native color chooser. Its appearance and controls depend on the browser and operating system. The picker accepts solid colors only, without opacity.

Use `value` with `onValueChange` to control the color, or set `defaultValue` to provide an initial color without managing state.

## Behavior

- Accepts three or six HEX digits, with or without `#`.
- `onValueChange` emits only valid, uppercase `#RRGGBB` colors.
- Incomplete text remains editable. Blur, Enter or Escape restores the last valid color.
- External value changes replace stale drafts.
- `disabled` and `readOnly` apply to both the input and swatch.
- `contentClassName` styles the swatch, not the browser’s color chooser.
- Standard input props (`id`, `name`, `aria-label`, `aria-describedby`, etc.) are forwarded to the text field. `className` styles the surrounding input group.

## Localization

English and French labels follow `KrakstackProvider`. An explicit `locale` overrides the provider. Use `messages` to override labels by exact locale or base language; English is the final fallback.

```tsx
<ColorPicker
  locale="fr"
  messages={{
    fr: { input: "Couleur de marque", open: "Choisir la couleur de marque" },
  }}
  value={color}
  onValueChange={setColor}
/>
```
