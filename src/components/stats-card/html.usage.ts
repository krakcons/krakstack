import type { Html } from "effect/ui/html";
import { Users } from "@krak-stack/registry/lucide-effect";
import { StatsCard } from "@krak-stack/registry/stats-card/html";

export const metric = <Msg>(h: Html.H<Msg>) =>
  StatsCard(h, {
    props: {
      title: "Users",
      value: 128,
      description: "Active users this month",
    },
    slots: { icon: Users(h, { size: 16 }) },
  });
