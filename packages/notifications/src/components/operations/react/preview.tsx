import { useState } from "react";
import {
  NotificationOperations,
  type NotificationOperationsProps,
} from "@krak-stack/notifications/admin/operations/react";
import { sendOperationsMessages } from "@/agent-examples/send/operations.messages";
import { getLocale } from "@/paraglide/runtime";

export const Preview = () => {
  const [view, setView] =
    useState<NotificationOperationsProps["view"]>("feedback");
  const [filters, setFilters] = useState<
    NotificationOperationsProps["filters"]
  >({});
  return (
    <NotificationOperations
      view={view}
      views={["feedback", "audit"]}
      filters={filters}
      messages={sendOperationsMessages(getLocale())}
      onView={setView}
      onFilters={setFilters}
      onRefresh={() => {}}
      onInspect={() => {}}
      onCloseInspection={() => {}}
      onDeliveryFeedback={() => {}}
      onAddSuppression={async () => {}}
      onRemoveSuppression={async () => {}}
    />
  );
};
