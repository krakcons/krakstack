import { m } from "@/paraglide/messages";

export const statsCardPreviewProps = () => ({
  cardHeading: m.stats_card_preview_standalone(),
  tabsHeading: m.stats_card_preview_tabs(),
  gridHeading: m.stats_card_preview_grid(),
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
  gridMetrics: [
    {
      id: "components",
      title: m.home_stats_components_title(),
      value: 128,
    },
    {
      id: "services",
      title: m.home_stats_services_title(),
      value: 24,
    },
    {
      id: "total",
      title: m.home_stats_total_title(),
      value: 152,
    },
    { id: "docs", title: m.home_nav_docs(), value: 46 },
  ],
});
