import { Redacted, Schema } from "effect";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { CopyButton } from "./html";
import {
  copyButtonPreviewAppearance,
  copyButtonPreviewVariants,
} from "./index.preview";

export const Preview = Html.component({
  name: "CopyButtonPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const locale = getLocale();
    const valueDescription = m.copy_button_preview_install_command();
    const value = Redacted.make(
      "bunx shadcn@latest add https://krakstack.net/r/copy-button-html.json",
    );
    return h.div.class("grid gap-6 sm:grid-cols-3").children(
      ...copyButtonPreviewVariants().map(({ copyVariant, label }) =>
        h.div.class("grid justify-items-start gap-2").children(
          h.p
            .class("text-muted-foreground text-sm font-medium")
            .children(label),
          CopyButton(h, {
            key: copyVariant,
            props: {
              value,
              valueDescription,
              copyVariant,
              locale,
              ...copyButtonPreviewAppearance,
            },
          }),
        ),
      ),
    );
  },
});
