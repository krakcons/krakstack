import { Layers } from "lucide-react";
import { m } from "@/paraglide/messages";
import { StatsCard } from "./react";

export const Preview = () => (
  <div className="max-w-sm">
    <StatsCard
      title={m.home_stats_components_title()}
      description={m.home_stats_components_description()}
      value={128}
      icon={<Layers aria-hidden />}
    />
  </div>
);
