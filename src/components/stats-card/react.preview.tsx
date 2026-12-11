import { MetricCard, MetricTabs } from "./react.usage";
import { metricTabsPreviewClass, statsCardPreviewProps } from "./index.preview";

export const Preview = () => {
  const { cardHeading, tabsHeading, card, label, metrics } =
    statsCardPreviewProps();
  return (
    <div className="w-full max-w-lg space-y-6">
      <section className="max-w-sm space-y-3">
        <h3 className="text-sm font-medium">{cardHeading}</h3>
        <div className="group/card-link">
          <MetricCard {...card} />
        </div>
      </section>
      <section className={metricTabsPreviewClass}>
        <h3 className="text-sm font-medium">{tabsHeading}</h3>
        <MetricTabs label={label} metrics={metrics} />
      </section>
    </div>
  );
};
