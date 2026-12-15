import {
  NotificationCampaigns,
  type NotificationCampaignsProps,
} from "@krak-stack/notifications/admin/campaigns/react";

// The host supplies the selected campaign and executes mutations.
export const CampaignsPage = (props: NotificationCampaignsProps) => (
  <NotificationCampaigns {...props} />
);
