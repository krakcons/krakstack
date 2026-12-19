import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { ViewEvents } from "../index";
import {
  initialView,
  updatePreviewView,
  viewPreviewExamples,
  viewPreviewProps,
} from "../index.preview";
import { ViewSchema } from "../schema";
import { ViewButton } from "./index";

const Example = Html.component({
  name: "ViewButtonExample",
  props: Schema.Struct({ iconOnly: Schema.Boolean }).annotate({
    identifier: "ViewButtonExampleProps",
  }),
  model: ViewSchema,
  message: ViewEvents,
}).make({
  init: () => initialView,
  update: {
    Changed: ($, { action }) => updatePreviewView($.model, action),
  },
  view: (h, value) =>
    ViewButton(h, {
      props: viewPreviewProps(getLocale(), value, h.props.iconOnly),
      onEmit: (event) => event,
    }),
});

export const Preview = Html.component({
  name: "ViewButtonPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div.class("flex flex-wrap items-start gap-8").children(
      viewPreviewExamples(getLocale()).map(({ key, label, iconOnly }) =>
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
