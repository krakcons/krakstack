---
slug: animated-list
path: /docs/animated-list
title: Animated List
description: Animate insertion, removal and reordering while preserving keyed child state.
order: 4
locale: en
section: components
type: reference
createdAt: "2026-11-10"
updatedAt: "2026-12-02"
---

# Animated List

A semantic unordered list powered by KrakMotion: shared native animation and pointer-drag internals, without an external animation library. Enable controlled vertical drag reordering with `onReorder`. The host supplies the items and owns all mutations. This is not cross-list dragging, pagination or virtualization.

The registry installs the shared KrakMotion internals automatically; package imports bundle them. No external animation library, stylesheet or provider is needed.

For source installs, import from `@/components/animated-list/react` or `@/components/animated-list/html`. The legacy `@/components/ui/animated-list` path remains available for React.

In Effect UI HTML, pass `{ key, label? }` descriptors as `props.items` and render each row with `renderItem`. Return a host message from `onReorder` to accept or persist the proposed order. Removed descriptors stay available to `renderItem` until their exit finishes.

## Drag and keyboard reordering

```tsx
<AnimatedList
  items={tasks}
  getKey={(task) => task.id}
  getItemLabel={(task) => task.title}
  onReorder={setTasks}
  label="Tasks"
  itemClassName="flex items-center gap-3 rounded-lg border bg-background p-3"
>
  {(task) => <span>{task.title}</span>}
</AnimatedList>
```

Drag the grip with a mouse or touch. Focus a grip and press Arrow Up/Down to move one position, or Home/End to move to an edge. Handles do not submit forms. Only the handle starts a drag, so item buttons, text selection and inputs keep their normal behavior. Without `onReorder`, no handles are rendered.

Dragging stays inside the list, with 12 pixels of vertical wiggle room beyond its edges. Set `dragOverflow={0}` for strict containment or supply another non-negative pixel allowance. The allowance is fixed, not an elastic stretch that grows with pointer distance.

Variable-height rows reorder when their leading edge crosses a neighbor’s midpoint. Even a tall row can reach the first and last positions without increasing drag overflow.

## API reference

`dragOverflow?: number` defaults to `12` pixels and applies only to pointer dragging. Keyboard reordering always stays within the list.

| Prop                         | Type                                   | Default                             |
| ---------------------------- | -------------------------------------- | ----------------------------------- |
| `items`                      | `readonly T[]`                         | Required                            |
| `getKey`                     | `(item: T) => string`                  | Required stable unique identity     |
| `children`                   | `(item: T) => ReactNode`               | Required item renderer              |
| `duration`                   | Milliseconds                           | `180`                               |
| `className`, `itemClassName` | `string`                               | List/item classes                   |
| `label`                      | `string`                               | Optional accessible list name       |
| `onReorder`                  | `(items: T[]) => void`                 | Off; enables vertical reordering    |
| `getItemLabel`               | `(item: T) => string`                  | Stable key; supply a readable label |
| `locale`, `messages`         | Locale and partial locale-keyed labels | Provider; English/French            |

Initial items render visible on the server. New and removed items fade; retained items animate position changes. Exiting items remain in flow until their exit finishes. Reduced-motion users receive immediate changes. Never use array indexes, random IDs or changing titles as keys.

Reordering emits a new array; update the controlled `items` immediately. Stable keys, rather than object references, identify dragged items. The host owns persistence, rollback and authorization. The component never writes to a server. Keep the callback attached throughout a reorder session; changing between static and reorderable modes remounts item content. Message keys are `reorder`, `instructions` and `position(label, position, total)`.

## Accessibility and integration

The component renders `ul` and `li`; return item contents, not another `li`. Handles have localized names and keyboard instructions. Accepted positions are announced in a status region. Removed items immediately become inert and hidden from assistive technology. Move focus to the next logical control before removing a focused item. Keep persistent drafts outside removed items. Prefer virtualization for large datasets and do not use this component for table rows or multi-column sorting. Dragging tracks ancestor scrolling but does not automatically scroll at the edges. Pointer cancellation ends the drag without rolling back accepted order changes. Resizing ends an active drag.

## Native animation internals

KrakMotion uses Pointer Events and pointer capture for dragging, FLIP measurements with the Web Animations API for position changes, and keyed presence for entry and exit. Keyboard controls do not depend on animation support. Browsers without the Web Animations API apply changes immediately; reduced motion disables transitions without disabling dragging.
