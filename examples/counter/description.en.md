# Counter

This source-only example shows how React and Effect UI HTML share a props schema and a state model. Each mounted counter keeps its own count. The buttons add or subtract one, and Reset restores the value captured on mount. The named output announces the current count.

**Save count** writes the current value without changing the draft. The `SaveCount` command invalidates the `ReadSavedCount` query for that `counterId`, and both views display the refetched value. Increment, decrement, and reset never write to the store. The examples supply an in-memory layer; saved values do not survive a reload.

## Preview and usage

| Platform       | Preview                                  | Usage                                |
| -------------- | ---------------------------------------- | ------------------------------------ |
| React          | [`react.preview.tsx`](react.preview.tsx) | [`react.usage.tsx`](react.usage.tsx) |
| Effect UI HTML | [`html.preview.ts`](html.preview.ts)     | [`html.usage.ts`](html.usage.ts)     |

Both previews use the same [examples](index.preview.ts), starting at `0` and `5`. Import the counter from the renderer file for your platform. There is no package export or shadcn install command for this example.

## Shared props

| Prop           | Purpose                                                                                                                                                                      |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `counterId`    | Required non-empty ID. Scopes reads, writes, and cache invalidation. When switching IDs in HTML, use the ID as the component key.                                            |
| `initialCount` | Starting value (a safe integer); defaults to `0`. Read once per mount.                                                                                                       |
| `locale`       | Overrides the nearest `KrakstackProvider` locale. Defaults to English without a provider.                                                                                    |
| `messages`     | Partial overrides for `title`, `decrement`, `increment`, `reset`, `save`, `saving`, and `saveFailed`. Exact locale wins over base language, then built-in English or French. |
| `classes`      | Replaces the default classes for `root`, `title`, `count`, or `actions`. Pass `""` to clear a slot.                                                                          |

## Dependencies

Both renderers use Effect UI and the site's Tailwind theme. React uses the KrakStack Effect UI adapter and shadcn/ui Button. Effect UI HTML uses effectcn Button.

[`index.ts`](index.ts) defines and implements the query for both renderers. The host supplies only the write: React takes an `onSave` callback, and `React.useCommandBinding` calls the latest committed callback without remounting the model. HTML supplies a `SaveCount` layer with `Component.provide`. Both snippets write to the same demo store that the query reads.
