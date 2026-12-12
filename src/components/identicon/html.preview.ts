import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Identicon } from "./html";
import { identiconPreviewRows } from "./index.preview";

export const Preview = Html.component({
  name: "IdenticonPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div
      .class("grid gap-3")
      .children(
        ...identiconPreviewRows.map(({ variant, examples }) =>
          h.div
            .class("flex flex-wrap items-center gap-2")
            .children(
              h.code
                .class("w-24 text-xs text-muted-foreground")
                .children(variant),
              ...examples.map((props) =>
                Identicon(h, { key: `${variant}:${props.seed}`, props }),
              ),
            ),
        ),
      ),
});
