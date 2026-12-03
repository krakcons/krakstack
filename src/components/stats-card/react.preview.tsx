import { Layers } from "lucide-react";
import { StatsCard } from "./react";
import { statsCardPreviewProps } from "./index.preview";

export const Preview = () => (
  <div className="max-w-sm">
    <StatsCard {...statsCardPreviewProps()} icon={<Layers aria-hidden />} />
  </div>
);
