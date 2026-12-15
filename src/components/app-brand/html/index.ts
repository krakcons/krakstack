import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { appBrandClasses } from "../classes";
import { AppBrandPropsSchema } from "../schema";

export type {
  AppBrandSharedProps as AppBrandProps,
  AppBrandClassNames,
} from "../schema";

export const AppBrand = Html.component({
  name: "AppBrand",
  props: AppBrandPropsSchema,
  slots: ["icon"],
  model: Schema.Null,
  message: Schema.Never,
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const { imageSrc, label, subtitle } = h.props;
    const classes = appBrandClasses(h.props, Boolean(imageSrc));
    return h.div
      .attr("data-slot", "app-brand")
      .class(classes.root)
      .children(
        h.div
          .attr("data-slot", "app-brand-visual")
          .class(classes.visual)
          .children(
            imageSrc
              ? h.img
                  .attrs({
                    "data-slot": "app-brand-image",
                    src: imageSrc,
                    alt: label,
                  })
                  .class(classes.image)
              : h.span
                  .attrs({
                    "data-slot": "app-brand-icon",
                    "aria-hidden": "true",
                  })
                  .class(classes.icon)
                  .style({ color: classes.iconColor })
                  .children(h.slots.icon),
          ),
        h.div
          .attr("data-slot", "app-brand-content")
          .class(classes.content)
          .children(
            h.span
              .attr("data-slot", "app-brand-label")
              .class(classes.label)
              .children(label),
            subtitle &&
              h.span
                .attr("data-slot", "app-brand-subtitle")
                .class(classes.subtitle)
                .children(subtitle),
          ),
      );
  },
});
