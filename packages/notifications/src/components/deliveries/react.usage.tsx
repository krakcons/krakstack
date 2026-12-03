import {
  NotificationDeliveries,
  type NotificationDeliveriesProps,
} from "@krak-stack/notifications/admin/deliveries/react";

// The host loads data for the selected source, view and table page.
export const DeliveryHistory = (props: NotificationDeliveriesProps) => (
  <NotificationDeliveries {...props} />
);
