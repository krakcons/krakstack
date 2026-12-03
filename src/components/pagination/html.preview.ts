import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { Pagination } from "./html";
import {
  initialPagination,
  paginationPreviewExamples,
  paginationPreviewProps,
} from "./index.preview";

const Message = UiSchema.TaggedEnum({
  PageChanged: { page: Schema.Int },
  PageSizeChanged: { pageSize: Schema.Int },
}).annotate({ identifier: "PaginationPreviewMessage" });

export const Preview = Html.component({
  name: "PaginationPreview",
  model: Schema.Struct({ page: Schema.Int, pageSize: Schema.Int }).annotate({
    identifier: "PaginationPreviewModel",
  }),
  message: Message,
}).make({
  init: () => initialPagination,
  update: {
    PageChanged: ($, { page }) => $.evolve({ page }),
    PageSizeChanged: ($, { pageSize }) => $.evolve({ page: 0, pageSize }),
  },
  view: (h, model) =>
    h.div.class("grid gap-8").children(
      ...paginationPreviewExamples().map(({ key, label, className, props }) =>
        h.section
          .key(key)
          .class("grid gap-3")
          .children(
            h.p
              .class("text-muted-foreground text-sm font-medium")
              .children(label),
            Pagination(h, {
              key,
              props: {
                ...paginationPreviewProps(model),
                ...props,
                className,
                locale: getLocale(),
              },
              onEmit: {
                PageChanged: ({ page }) => Message.PageChanged({ page }),
                PageSizeChanged: ({ pageSize }) =>
                  Message.PageSizeChanged({ pageSize }),
              },
            }),
          ),
      ),
    ),
});
