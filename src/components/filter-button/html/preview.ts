import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { FilterEvents } from "../index";
import { ColumnFilter } from "../schema";
import {
  initialPreviewFilters,
  filterPreviewExamples,
  previewFields,
  updatePreviewFilters,
} from "../index.preview";
import { FilterButton } from "./index";

const Example = Html.component({
  name: "FilterButtonExample",
  props: Schema.Struct({ iconOnly: Schema.Boolean }).annotate({
    identifier: "FilterButtonExampleProps",
  }),
  model: Schema.Array(ColumnFilter),
  message: FilterEvents,
}).make({
  init: ({ props }) => (props.iconOnly ? [] : initialPreviewFilters),
  update: {
    Changed: ($, { id, filter }) => updatePreviewFilters($.model, id, filter),
    Cleared: () => [],
  },
  view: (h, filters) => {
    const locale = getLocale();
    return FilterButton(h, {
      props: {
        fields: previewFields(locale),
        filters,
        locale,
        iconOnly: h.props.iconOnly,
      },
      onEmit: (event) => event,
    });
  },
});

export const Preview = Html.component({
  name: "FilterButtonPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div.class("flex flex-wrap items-start gap-8").children(
      filterPreviewExamples(getLocale()).map(({ key, label, iconOnly }) =>
        h.section
          .key(key)
          .class("grid justify-items-start gap-2")
          .children(
            h.p.class("text-muted-foreground text-sm").children(label),
            Example(h, { key, props: { iconOnly } }),
          ),
      ),
    ),
});
