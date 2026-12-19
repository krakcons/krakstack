import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { FilterButton } from "@krak-stack/registry/filter-button/html";
import { ColumnFilter } from "@krak-stack/registry/filter-button/schema";

const Message = UiSchema.TaggedEnum({
  Changed: { id: Schema.String, filter: Schema.NullOr(ColumnFilter) },
  Cleared: {},
});

export const ListFilters = Html.component({
  name: "ListFilters",
  props: Schema.Struct({ titleLabel: Schema.String }),
  model: Schema.Array(ColumnFilter),
  message: Message,
}).make({
  init: () => [],
  update: {
    Changed: ($, { id, filter }) => [
      ...$.model.filter((item) => item.id !== id),
      ...(filter ? [filter] : []),
    ],
    Cleared: () => [],
  },
  view: (h, filters) =>
    FilterButton(h, {
      props: {
        fields: [{ id: "title", label: h.props.titleLabel, kind: "text" }],
        filters,
      },
      onEmit: (event) => event,
    }),
});
