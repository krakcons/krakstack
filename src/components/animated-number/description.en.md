---
slug: animated-number
path: /docs/animated-number
title: Animated Number
description: Animate localized numeric targets without streaming intermediate values to assistive technology.
order: 4
locale: en
section: components
type: reference
createdAt: "2026-11-10"
updatedAt: "2026-12-02"
---

# Animated Number

A numeric transition formatted by Intl.NumberFormat. The first server render shows the actual target, not zero; subsequent target changes animate from the displayed value.

Both renderers interpolate values with the browser’s animation frames. No external animation library, stylesheet or provider is needed for animation; locale follows KrakstackProvider when present.

For source installs, import from `@/components/animated-number/react` or `@/components/animated-number/html`. The legacy `@/components/ui/animated-number` path remains available for React.

## API reference

| Prop        | Type                       | Default                 |
| ----------- | -------------------------- | ----------------------- |
| `value`     | `number`                   | Required target         |
| `duration`  | Milliseconds               | `350`                   |
| `format`    | `Intl.NumberFormatOptions` | Intl defaults           |
| `locale`    | Locale identifier          | Provider; `en` fallback |
| `className` | `string`                   | Wrapper classes         |

Use `format` for currency, percentages, grouping and decimal places. Rapid updates interrupt the previous transition. Reduced motion or zero duration applies the target immediately. Non-finite values are formatted without interpolation. Supply valid Intl locales and options; validate untrusted configuration at the application boundary.

## Accessibility and integration

A screen-reader-only value contains the localized final target. The moving visual value is `aria-hidden`, avoiding intermediate announcements. The component does not create a live region; add one only when the business event warrants an announcement. Supply surrounding context such as “Total revenue.” Motion is presentation, not calculation: retain authoritative financial values and rounding rules in the domain layer. Do not use interpolated numbers to communicate actual task progress.
