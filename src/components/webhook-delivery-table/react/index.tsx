import { Component, View } from "effect/ui";
import { Check, Clock, FileJson, X } from "lucide-react";
import {
  DataTable,
  type DataTableColDef,
  type DataTableProps,
} from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { React } from "@/lib/effect-ui-adapter/react";
import {
  webhookDeliveryMessages,
  webhookDeliveryStatus,
  webhookDeliveryStatusDetails,
  webhookDeliveryTableBehaviours,
  webhookDeliveryTableOptions,
  WebhookDeliveryTableMessage as Message,
  type WebhookDeliveryMessages,
} from "../index";
import type { WebhookDeliveryRow, WebhookDeliverySharedProps } from "../schema";
export { webhookDeliveryStatus } from "../index";
export type { WebhookDeliveryMessages } from "../index";
export type { WebhookDeliveryRow } from "../schema";

const DeliveryTableModel = Component.define(webhookDeliveryTableOptions).make({
  ...webhookDeliveryTableBehaviours,
  view: () => View.text(""),
});

export type WebhookDeliveryTableProps<T extends WebhookDeliveryRow> = Pick<
  DataTableProps<T>,
  "state" | "onStateChange" | "status"
> &
  Omit<WebhookDeliverySharedProps, "entries" | "messages"> & {
    entries: readonly T[];
    messages?: Readonly<Record<string, Partial<WebhookDeliveryMessages>>>;
    /** Application-owned navigation and resource references. */
    linksColumn?: DataTableColDef<T>;
  };

export const WebhookDeliveryTable = <T extends WebhookDeliveryRow>({
  entries,
  rowCount,
  locale: localeOverride,
  messages,
  events = [],
  linksColumn,
  state,
  onStateChange,
  status,
}: WebhookDeliveryTableProps<T>) => {
  const locale = useKrakstackLocale(localeOverride);
  const labels = webhookDeliveryMessages(locale, messages);
  const { model, send } = React.useView(DeliveryTableModel, {
    entries,
    rowCount,
    query: { page: state?.page ?? 0, pageSize: state?.pageSize ?? 20 },
  });
  const selected = entries.find(({ id }) => id === model.selectedId);
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const statusLabels = {
    pending: labels.pending,
    success: labels.success,
    failed: labels.failed,
  };
  const columns: DataTableColDef<T>[] = [
    { field: "id", headerName: labels.identifier },
    {
      field: "event",
      headerName: labels.event,
      valueGetter: ({ data }) =>
        events.find((event) => event.value === data.event)?.label ?? data.event,
      filterValueGetter: ({ data }) => data.event,
      filterable: events.length > 0,
      filterOptions: events,
    },
    {
      field: "status",
      headerName: labels.status,
      type: "reference",
      filterValueGetter: ({ data }) => webhookDeliveryStatus(data),
      valueGetter: ({ data }) => statusLabels[webhookDeliveryStatus(data)],
      filterOptions: Object.entries(statusLabels).map(([value, label]) => ({
        value,
        label,
      })),
      typeOptions: {
        imageVariant: "square",
        getItem: (delivery) => {
          const displayStatus = webhookDeliveryStatus(delivery);
          return {
            label: statusLabels[displayStatus],
            description: webhookDeliveryStatusDetails(
              delivery,
              labels,
              dateFormatter,
            ),
            icon:
              displayStatus === "failed" ? (
                <X />
              ) : displayStatus === "success" ? (
                <Check />
              ) : (
                <Clock />
              ),
            iconClassName:
              displayStatus === "failed"
                ? "bg-destructive/10 text-destructive"
                : displayStatus === "success"
                  ? "bg-success/10 text-success"
                  : "bg-primary/10 text-primary",
          };
        },
      },
    },
    ...(linksColumn ? [linksColumn] : []),
    {
      colId: "data",
      headerName: labels.payload,
      sortable: false,
      filterable: false,
      cellRenderer: ({ data }) => (
        <Button
          variant="outline"
          size="sm"
          onClick={(event) => {
            event.stopPropagation();
            send(Message.OpenPayload({ id: data.id }));
          }}
        >
          <FileJson data-icon="inline-start" />
          {labels.viewPayload}
        </Button>
      ),
    },
    { field: "createdAt", headerName: labels.createdAt, type: "dateTime" },
    { field: "completedAt", headerName: labels.completedAt, type: "dateTime" },
  ];
  return (
    <>
      <DataTable
        locale={locale}
        rowData={entries}
        getRowId={(row) => row.id}
        columnDefs={columns}
        initialState={{ columnVisibility: { id: false } }}
        state={state}
        onStateChange={onStateChange}
        status={status}
        features={{
          search: true,
          export: { baseName: "webhook-deliveries" },
          pagination: { mode: "server", rowCount },
        }}
      />
      <Dialog
        open={selected !== undefined}
        onOpenChange={(open) => {
          if (!open) send(Message.ClosePayload());
        }}
      >
        <DialogContent className="grid max-h-[calc(100svh-2rem)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{labels.payload}</DialogTitle>
          </DialogHeader>
          <div className="min-h-0 overflow-auto">
            <CodeBlock
              code={JSON.stringify(selected?.data ?? null, null, 2)}
              language="json"
              locale={locale}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
