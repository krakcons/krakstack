import { Html } from "effect/ui/html";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { animatedNumberBehaviours, animatedNumberOptions } from "../index";

export type { AnimatedNumberProps } from "../schema";

export const AnimatedNumber = Html.component({
  ...animatedNumberOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...animatedNumberBehaviours,
  view: (h, model) => {
    const { value, locale, format, className } = h.props;
    const formatter = new Intl.NumberFormat(
      locale ?? h.reads.localeConfig?.locale ?? "en",
      format,
    );
    return h.span
      .attr("data-slot", "animated-number")
      .class(className)
      .children(
        h.span.class("sr-only").children(formatter.format(value)),
        h.span
          .attr("aria-hidden", "true")
          .children(formatter.format(model.displayed)),
      );
  },
});
