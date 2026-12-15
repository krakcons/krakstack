import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { LoaderCircle } from "@/lib/lucide-effect";
import { resolveLoadingClasses } from "../classes";
import { loadingLabel } from "../index";
import { LoadingPropsSchema } from "../schema";

export type { LoadingProps } from "../schema";

export const Loading = Html.component({
  name: "Loading",
  props: LoadingPropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  reads: { localeConfig: krakstackLocaleRead },
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const { label, locale, messages } = h.props;
    const slots = resolveLoadingClasses(h.props);
    return h.div
      .class(slots.root)
      .attr("role", "status")
      .children(
        LoaderCircle(h, { size: 16, className: slots.icon }),
        label ??
          loadingLabel(
            locale ?? h.reads.localeConfig?.locale ?? "en",
            messages,
          ),
      );
  },
});
