import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { FileText } from "@krak-stack/registry/lucide-effect";
import { VirtualizedCombobox } from "./.";
import { selectionId, selectionIds } from "../index";
import { previewExamples } from "../index.preview";

const Message = UiSchema.TaggedEnum({
  Selected: { single: Schema.NullOr(Schema.String) },
  SelectedDetail: { detail: Schema.NullOr(Schema.String) },
  SelectedMany: { multiple: Schema.Array(Schema.String) },
}).annotate({ identifier: "VirtualizedComboboxPreviewMessage" });

export const Preview = Html.component({
  name: "VirtualizedComboboxPreview",
  model: Schema.Struct({
    single: Schema.NullOr(Schema.String),
    detail: Schema.NullOr(Schema.String),
    multiple: Schema.Array(Schema.String),
  }).annotate({ identifier: "VirtualizedComboboxPreviewModel" }),
  message: Message,
}).make({
  init: () => ({ single: null, detail: null, multiple: [] }),
  update: {
    Selected: ($, { single }) => $.evolve({ single }),
    SelectedDetail: ($, { detail }) => $.evolve({ detail }),
    SelectedMany: ($, { multiple }) => $.evolve({ multiple }),
  },
  view: (h, model) =>
    h.div.class("grid gap-6 lg:grid-cols-2").children(
      ...previewExamples().map(({ key, title, description, props }) =>
        h.section
          .key(key)
          .class("grid gap-3")
          .children(
            h.h3.class("font-medium").children(title),
            h.p.class("text-muted-foreground text-sm").children(description),
            VirtualizedCombobox(h, {
              key,
              props: props.multiple
                ? {
                    ...props,
                    locale: getLocale(),
                    value: model.multiple.flatMap(
                      (id) =>
                        props.items.find(({ value }) => value === id) ?? [],
                    ),
                  }
                : {
                    ...props,
                    items:
                      key === "details"
                        ? props.items.map((item) =>
                            item.value === "guide"
                              ? { ...item, icon: FileText }
                              : item,
                          )
                        : props.items,
                    locale: getLocale(),
                    value:
                      props.items.find(
                        ({ value }) =>
                          value ===
                          (key === "details" ? model.detail : model.single),
                      ) ?? null,
                  },
              onEmit: {
                OpenChanged: () => undefined,
                SearchChanged: () => undefined,
                ValueChanged: ({ value }) =>
                  props.multiple
                    ? Message.SelectedMany({
                        multiple: selectionIds(value),
                      })
                    : key === "details"
                      ? Message.SelectedDetail({ detail: selectionId(value) })
                      : Message.Selected({
                          single: selectionId(value),
                        }),
              },
            }),
          ),
      ),
    ),
});
