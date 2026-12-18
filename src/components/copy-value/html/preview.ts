import { Redacted, Schema } from "effect";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { Mail } from "@krak-stack/registry/lucide-effect";
import { CopyValue } from "./.";
import { copyValuePreviewExamples } from "../index.preview";

export const Preview = Html.component({
  name: "CopyValuePreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div.class("mx-auto grid max-w-md gap-6").children(
      ...copyValuePreviewExamples().map(({ key, icon, props }) =>
        CopyValue(h, {
          key,
          props: { ...props, value: Redacted.make(props.value) },
          ...(icon === "mail"
            ? { slots: { icon: Mail(h, { size: 16 }) } }
            : {}),
        }),
      ),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.new_components_secret_help()),
    ),
});
