---
slug: virtualized-combobox
path: /docs/virtualized-combobox
title: "Virtualized Combobox"
description: "A searchable, virtualized Base UI combobox with single and multiple selection, controlled search, custom triggers, and localized labels."
order: 4
locale: en
section: components
type: reference
---

# Virtualized Combobox

## Overview

`VirtualizedCombobox` combines Base UI and TanStack Virtual in React, and uses the Effect UI Kit combobox and virtual list in HTML. Both support single and multiple selection and controlled open and search state.

Set the active locale once with `KrakstackProvider`; pass `locale` directly only when a component needs an override. Message overrides are keyed by arbitrary locale strings, so additional languages can be supplied with `messages={{ es: { ... } }}`. Exact locale keys such as `es-MX` take precedence over base keys such as `es`; English is the final fallback.

## Detailed example

Set `description`, `imageSrc`, or `icon` directly on each option. An image takes precedence over an icon. React accepts a React node for `icon`; Effect UI HTML accepts a Lucide icon renderer.

```tsx
const [value, setValue] = useState(null);

<VirtualizedCombobox
  ariaLabel="Select a city"
  emptyLabel="No cities found."
  items={cities}
  onValueChange={setValue}
  placeholder="Select a city"
  value={value}
/>;
```

Set `multiple` and pass an array value for multi-selection. Use `searchValue` and `onSearchValueChange` for remote search.

In HTML, `ValueChanged` emits option IDs rather than objects. Keep the selected option records in the host, including those not present in the latest search results. `SearchChanged` and `OpenChanged` emit requests for the corresponding controlled props. Set `filter: "none"` if the server already filters the options. Use `triggerLabel` to change the button text. Custom trigger elements, item renderers, and imperative TanStack virtualizer refs are React-only. For the HTML `messages` override, use a string with `{count}` for the selected-count label.
