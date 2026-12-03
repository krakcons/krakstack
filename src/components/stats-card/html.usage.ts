import type { Html } from "effect/ui/html";
import type { View } from "effect/ui";
import { StatsCard } from "@krak-stack/registry/stats-card/html";

export const metric = <Msg>(h: Html.H<Msg>, icon: View.Content<Msg>) =>
  StatsCard(h, {
    props: {
      title: "Users",
      value: 128,
      description: "Active users this month",
    },
    slots: { icon },
  });
