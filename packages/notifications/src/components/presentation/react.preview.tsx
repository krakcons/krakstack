import {
  NotificationPresentationProvider,
  NotificationReference,
} from "@krak-stack/notifications/admin/presentation/react";
import { DataTable } from "@krak-stack/registry/data-table/react";
import { Badge } from "@/components/ui/badge";

export const Preview = () => (
  <NotificationPresentationProvider
    Table={DataTable}
    renderReference={(_kind, id) => (
      <Badge variant="secondary">{id === "contact-1" ? "Camille" : id}</Badge>
    )}
  >
    <NotificationReference kind="contact" id="contact-1" />
  </NotificationPresentationProvider>
);
