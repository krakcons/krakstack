`ViewButton` puts layout, sort order, grouping, and field visibility in one menu. Supply only the options your view supports. Use stable IDs for layouts and fields, and pass localized labels.

Display, Grouping, and Columns are directly selectable in the menu. Each field under Sorting opens its direction options.

The button emits a typed `ViewAction`. Apply the action to your own state and pass the resulting `value` back to the button. **Reset** emits `{ _tag: "Reset" }`: return to the first available layout, clear sorting and grouping, and show all columns. `ViewSchema` validates those settings for storage.

Use `iconOnly` for an icon trigger that keeps its accessible name. Use `inMenubar` when composing the button into a menubar. Labels default to English or French through the provider or the `locale` prop and can be overridden individually.

Use `hideLabelOnMobile` to show the label only on larger screens. A dot marks sorting, grouping, hidden fields, or a layout other than the first listed option.

In React, pass a named button element as `trigger`, for example `trigger={<Button>Display settings</Button>}`. In Effect UI HTML, set `customTrigger: true` in `props` and pass `slots: { trigger: h.span("Display settings") }` to replace the button’s contents. Use `labels.view` for its accessible name and `triggerClassName` to style the button.
