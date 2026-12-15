import {
  NotificationOperations,
  type NotificationOperationsProps,
} from "@krak-stack/notifications/admin/operations/react";

export const FeedbackAndAudit = (props: NotificationOperationsProps) => (
  <NotificationOperations {...props} views={["feedback", "audit"]} />
);
