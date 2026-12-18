---
title: Island
description: Embed React in Effect UI HTML, or Effect UI HTML in React.
section: services
order: 10004
createdAt: 2026-12-18
---

# Island

Use an island when part of a page needs a different renderer. The import path names the **host**: `island/html` is for Effect UI HTML pages, and `island/react` is for React pages.

## React in Effect UI HTML

Pass a React component and its props to `ReactIsland` in your Effect UI HTML view. The component renders in the browser, and its React root unmounts when the host element is removed. Use React’s `lazy()` if you want to load the component separately.

```ts
import { ReactIsland } from "@krak-stack/registry/island/html";
import { Widget } from "./react-widget";

// Inside an Effect UI HTML view:
ReactIsland(h, {
  component: Widget,
  props: { title: "Example" },
});
```

Include any React providers the component needs inside the island. Props update without remounting the React root. Use a new element key to reset local state.

## Effect UI HTML in React

Create a mount for the Effect UI HTML component with `makeEffectHtmlIslandMount`. Create it outside the React render function for fixed inputs, or memoize it when the inputs change.

```tsx
import {
  EffectHtmlIsland,
  makeEffectHtmlIslandMount,
} from "@krak-stack/registry/island/react";
import { Widget } from "./html-widget";

const mount = makeEffectHtmlIslandMount(Widget, {});

export const Page = () => (
  <EffectHtmlIsland
    mount={mount}
    messages={{
      en: { loading: "Loading widget…", failed: "Could not load the widget." },
    }}
  />
);
```

For server-rendered widgets, pass the `{ html, state }` returned by `HtmlServer.renderToHtml` as `rendered`. The island hydrates that HTML and preserves its live state when the parent rerenders.

Both islands accept `locale` and a `messages` object keyed by locale, with optional `loading` and `failed` overrides. English and French messages are built in.
