import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { identiconMotionClasses } from "../classes";
import { identiconArtwork } from "../index";
import { IdenticonPropsSchema } from "../schema";

export type { IdenticonProps, IdenticonVariant } from "../schema";

export const Identicon = Html.component({
  name: "Identicon",
  props: IdenticonPropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const { seed, variant, animated, size = 32, label, className } = h.props;
    const { background, paths } = identiconArtwork(seed, variant);

    return h.svg
      .class(
        animated
          ? [identiconMotionClasses.root, className].filter(Boolean).join(" ")
          : (className ?? ""),
      )
      .attrs({
        ...(label
          ? { role: "img", "aria-label": label }
          : { "aria-hidden": "true" }),
        width: String(size),
        height: String(size),
        viewBox: "0 0 32 32",
      })
      .children(
        h.rect.attrs({ width: "32", height: "32", rx: "7", fill: background }),
        h.g
          .class(animated ? identiconMotionClasses.artwork : "")
          .children(
            ...paths.map(({ d, fill, part }) =>
              h.path
                .class(
                  animated && part === "eyes"
                    ? identiconMotionClasses.eyes
                    : "",
                )
                .attrs({ d, fill }),
            ),
          ),
      );
  },
});
