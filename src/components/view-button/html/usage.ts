import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { ViewButton, ViewSchema } from "@krak-stack/registry/view-button/html";

const Message = UiSchema.TaggedEnum({ LayoutChanged: { view: Schema.String } });

export const ListViewOptions = Html.component({
  name: "ListViewOptions",
  props: Schema.Struct({
    listLabel: Schema.String,
    galleryLabel: Schema.String,
  }),
  model: ViewSchema,
  message: Message,
}).make({
  init: () => ({ view: "list", grouping: [], visibility: {} }),
  update: { LayoutChanged: ($, { view }) => $.evolve({ view }) },
  view: (h, value) =>
    ViewButton(h, {
      props: {
        value,
        layouts: [
          { id: "list", label: h.props.listLabel },
          { id: "gallery", label: h.props.galleryLabel },
        ],
      },
      onEmit: {
        Changed: ({ action }) =>
          action._tag === "Layout"
            ? Message.LayoutChanged({ view: action.view })
            : undefined,
      },
    }),
});
