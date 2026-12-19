`FilterButton` adds a filter menu to a list, gallery, or table. Supply labeled fields with kind `text`, `number`, `date`, `boolean`, or `values`. For `values`, supply the selectable IDs and labels in `options`.

The caller owns the applied filters and decides how they affect the results. A `null` filter clears that field. **Reset** requests clearing all applied filters. `FilterSchema` describes the optional search term and typed filters that `ListQuery` accepts.

Render the button on its own or set `inMenubar` inside an existing menubar. Use `locale` or `KrakstackProvider` to choose English or French, and `labels` to override individual labels.

An active filter is marked with a dot on the trigger. Use `iconOnly` for a compact button, or `hideLabelOnMobile` to show the label only on larger screens.

In React, pass a named button element as `trigger`, for example `trigger={<Button>Refine results</Button>}`. In Effect UI HTML, set `customTrigger: true` in `props` and pass `slots: { trigger: h.span("Refine results") }` to replace the button’s contents. Use `labels.filters` for its accessible name and `triggerClassName` to style the button.
