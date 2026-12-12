import { Tabs } from "@base-ui/react/tabs";
import {
  StatsCard,
  StatsCardGroup,
} from "@krak-stack/registry/stats-card/react";
import { BookOpen, Box, Database, Layers } from "lucide-react";
import { useState } from "react";

type Metric = { title: string; value: number; description: string };
type GridMetric = Pick<Metric, "title" | "value"> & {
  id: string;
  description?: string;
};

export const MetricGrid = ({ metrics }: { metrics: readonly GridMetric[] }) => (
  <StatsCardGroup>
    {metrics.map(({ id, ...metric }) => {
      const Icon =
        id === "services"
          ? Database
          : id === "total"
            ? Box
            : id === "docs"
              ? BookOpen
              : Layers;
      return <StatsCard key={id} {...metric} icon={<Icon aria-hidden />} />;
    })}
  </StatsCardGroup>
);

export const MetricCard = (metric: Metric) => (
  <StatsCard {...metric} icon={<Layers aria-hidden />} />
);

export const MetricTabs = ({
  label,
  metrics,
}: {
  label: string;
  metrics: readonly (Metric & { id: string })[];
}) => {
  const [selected, setSelected] = useState<string | null>(
    metrics[0]?.id ?? null,
  );
  if (metrics.length === 0) return null;

  return (
    <Tabs.Root
      value={selected}
      onValueChange={setSelected}
      className="space-y-3"
    >
      <StatsCardGroup>
        <Tabs.List aria-label={label}>
          {metrics.map(({ id, title, value }) => (
            <Tabs.Tab key={id} value={id}>
              <StatsCard
                active={id === selected}
                title={title}
                value={value}
                icon={
                  id === "services" ? (
                    <Database aria-hidden />
                  ) : (
                    <Layers aria-hidden />
                  )
                }
              />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </StatsCardGroup>
      {metrics.map(({ id, description }) => (
        <Tabs.Panel
          key={id}
          value={id}
          className="text-muted-foreground text-sm"
        >
          {description}
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
};
