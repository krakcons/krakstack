import type { ReactNode } from "react";
import { DataTable } from "@krak-stack/registry/data-table/react";
import { NotificationPresentationProvider } from "@krak-stack/notifications/admin/presentation/react";

export const AdminPresentation = ({
  children,
  contactNames,
}: {
  children: ReactNode;
  contactNames: Readonly<Record<string, string>>;
}) => (
  <NotificationPresentationProvider
    Table={DataTable}
    renderReference={(kind, id) =>
      kind === "contact" ? (contactNames[id] ?? id) : id
    }
  >
    {children}
  </NotificationPresentationProvider>
);
