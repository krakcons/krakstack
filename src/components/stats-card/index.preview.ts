import { m } from "@/paraglide/messages";

export const metricTabsPreviewClass =
  "space-y-3 [@media(hover:hover)]:[&_[role=tab]:hover]:bg-accent";

export const statsCardPreviewProps = () => ({
  cardHeading: m.stats_card_preview_standalone(),
  tabsHeading: m.stats_card_preview_tabs(),
  card: {
    title: m.home_stats_components_title(),
    value: 128,
    description: m.home_stats_components_description(),
  },
  label: m.stats_card_preview_label(),
  metrics: [
    {
      id: "components",
      title: m.home_stats_components_title(),
      value: 128,
      description: m.home_stats_components_description(),
    },
    {
      id: "services",
      title: m.home_stats_services_title(),
      value: 24,
      description: m.home_stats_services_description(),
    },
  ],
});
