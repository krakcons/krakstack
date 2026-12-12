import { MetricCard, MetricGrid, MetricTabs } from "./react.usage";
import { statsCardPreviewProps } from "./index.preview";

export const Preview = () => {
  const {
    cardHeading,
    tabsHeading,
    gridHeading,
    card,
    label,
    metrics,
    gridMetrics,
  } = statsCardPreviewProps();
  return (
    <div className="w-full max-w-3xl min-w-0 space-y-6">
      <section className="max-w-sm space-y-3">
        <h3 className="text-sm font-medium">{cardHeading}</h3>
        <div className="group/card-link">
          <MetricCard {...card} />
        </div>
      </section>
      <section className="max-w-lg min-w-0 space-y-3">
        <h3 className="text-sm font-medium">{tabsHeading}</h3>
        <MetricTabs label={label} metrics={metrics} />
      </section>
      <section className="space-y-3">
        <h3 className="text-sm font-medium">{gridHeading}</h3>
        <MetricGrid metrics={gridMetrics} />
      </section>
    </div>
  );
};
