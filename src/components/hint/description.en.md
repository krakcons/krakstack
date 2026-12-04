---
slug: hint
path: /docs/hint
title: Hint
description: Contextual inline guidance with field, lightbulb, keyboard and touch triggers.
order: 4
locale: en
section: components
type: reference
createdAt: "2026-12-03"
updatedAt: "2026-12-03"
---

# Hint

Supplementary text starts visually hidden beside a lightbulb. Hover the associated field or bulb, focus either with the keyboard, or tap the bulb to reveal it. Text keeps its space when hidden, so showing it does not shift the form. On small screens, guidance sits below the field.

## Installation

```sh
bunx shadcn@latest add @krak-stack/hint
```

Package export: `@krak-stack/registry/hint`.

## Usage

```tsx
import { Hint } from "@/components/ui/hint";

<Hint content={m.summary_help()} triggerLabel={m.summary_help_label()}>
  {({ descriptionId }) => (
    <div>
      <label htmlFor="summary">{m.summary()}</label>
      <textarea id="summary" aria-describedby={descriptionId} />
    </div>
  )}
</Hint>;
```

Omit children for an icon-only hint. The children render callback associates controls with the persistent description. Append `descriptionId` to existing `aria-describedby` IDs rather than replacing validation or other help.

## Interaction and accessibility

Pointer hover and focus within the whole hint reveal its text. Moving onto the text keeps it visible. Clicking or tapping the bulb pins it; another click, leaving focus, an outside pointer press or Escape dismisses it. Escape does not move focus or prevent the field's own keyboard handling. Returning to the target with the pointer or keyboard reveals the hint again.

The bulb is a non-submit button with a required localized `triggerLabel`. `content` is localized plain text: no links, buttons or other interactive content. Its stable ID remains available for `aria-describedby` even when CSS hides the text. The icon is decorative. Hints are supplementary; required instructions, validation and warnings must stay visible. Portalled controls remain responsible for their own focus handling; the hint does not intercept or modify them.

## Styling

The solid bulb uses the theme’s primary color whenever the hint text is visible and returns to muted when dismissed. The icon is also exported as `SolidLightbulb` ([Font Awesome Free 5.15.2](https://fontawesome.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).

`className` styles the root. `classNames` exposes `target`, `aside`, `trigger`, `icon` and `content`. Override the bulb color through `classNames.trigger` or replace the bulb with the `icon` prop.

Stable slots are `hint`, `hint-target`, `hint-aside`, `hint-trigger`, `hint-icon` and `hint-content`. The root, trigger and content expose `data-state="open"` or `"closed"`. Keep the content's closed-state visibility rule and the trigger's focus indicator when styling.

```tsx
<Hint
  content={m.summary_help()}
  triggerLabel={m.summary_help_label()}
  className="profile-hint"
  classNames={{
    aside: "profile-hint-aside",
    trigger: "profile-hint-trigger",
    icon: "profile-hint-icon",
    content: "profile-hint-content",
  }}
/>
```

Keep branded recipes in app-owned wrappers or CSS. Do not edit installed registry files. This is inline guidance, not a floating tooltip; no popup runtime or new dependency is needed.
