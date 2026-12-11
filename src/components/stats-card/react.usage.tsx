import { Tabs } from "@base-ui/react/tabs";
import {
  StatsCard,
  statsCardTabsClasses,
} from "@krak-stack/registry/stats-card/react";
import { Database, Layers } from "lucide-react";

type Metric = { title: string; value: number; description: string };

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
  const first = metrics[0];
  if (!first) return null;

  return (
    <Tabs.Root defaultValue={first.id} className="space-y-3">
      <Tabs.List aria-label={label} className={statsCardTabsClasses.list}>
        {metrics.map(({ id, title, value }) => (
          <Tabs.Tab key={id} value={id} className={statsCardTabsClasses.tab}>
            <StatsCard
              variant="embedded"
              title={title}
              value={value}
              description=""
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
