import type { Html } from "effect/ui/html";
import { AutoHeight } from "@krak-stack/registry/auto-height/html";

export const details = <Msg>(h: Html.H<Msg>, expanded: boolean) =>
  AutoHeight(h, {
    props: { duration: 220, contentClassName: "p-5" },
    slots: { content: [h.p("Summary"), expanded && h.p("Additional details")] },
  });
