import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Pagination } from "@krak-stack/registry/pagination/html";

const Message = UiSchema.TaggedEnum({
  PageChanged: { page: Schema.Int },
  PageSizeChanged: { pageSize: Schema.Int },
}).annotate({ identifier: "ResultPagesMessage" });

export const ResultPages = Html.component({
  name: "ResultPages",
  props: Schema.Struct({ totalRows: Schema.Int }).annotate({
    identifier: "ResultPagesProps",
  }),
  model: Schema.Struct({ page: Schema.Int, pageSize: Schema.Int }).annotate({
    identifier: "ResultPagesModel",
  }),
  message: Message,
}).make({
  init: () => ({ page: 0, pageSize: 20 }),
  update: {
    PageChanged: ($, { page }) => $.evolve({ page }),
    PageSizeChanged: ($, { pageSize }) => $.evolve({ page: 0, pageSize }),
  },
  view: (h, { page, pageSize }) =>
    Pagination(h, {
      props: {
        page,
        pageSize,
        pageCount: Math.ceil(h.props.totalRows / pageSize),
        totalRows: h.props.totalRows,
      },
      onEmit: {
        PageChanged: ({ page }) => Message.PageChanged({ page }),
        PageSizeChanged: ({ pageSize }) =>
          Message.PageSizeChanged({ pageSize }),
      },
    }),
});
