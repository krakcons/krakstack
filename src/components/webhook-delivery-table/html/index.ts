import { Html } from "effect/ui/html";
import { Dialog } from "effect/ui/kit";
import { DataTable, type DataTableColumn } from "@/components/data-table/html";
import { buttonVariants } from "@/components/effectcn/button";
import {
  DialogBackdrop,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  webhookDeliveryMessages,
  webhookDeliveryStatus,
  webhookDeliveryStatusDetails,
  webhookDeliveryTableBehaviours,
  WebhookDeliveryTableMessage as Message,
  webhookDeliveryTableOptions,
} from "../index";

export type {
  WebhookDeliveryTableHtmlProps as WebhookDeliveryTableProps,
  WebhookDeliveryQuery,
  WebhookDeliveryRow,
} from "../schema";
export { WebhookDeliveryQuerySchema } from "../schema";

/** Entries are a server page. The host handles query, export and authorized links. */
export const WebhookDeliveryTable = Html.component({
  ...webhookDeliveryTableOptions,
  reads: { locale: krakstackLocaleRead },
}).make({
  ...webhookDeliveryTableBehaviours,
  view: (h, { selectedId }) => {
    const { query, entries, rowCount, events = [], canExport, links } = h.props;
    const locale = h.props.locale ?? h.reads.locale?.locale ?? "en";
    const labels = webhookDeliveryMessages(locale, h.props.messages);
    const dates = new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    });
    const selected = entries.find(({ id }) => id === selectedId);
    const statuses = (["pending", "success", "failed"] as const).map(
      (value) => ({
        value,
        label: labels[value],
      }),
    );
    const columns: DataTableColumn[] = [
      {
        id: "id",
        headerName: labels.identifier,
        type: "text",
        filterable: false,
      },
      {
        id: "event",
        headerName: labels.event,
        type: "list",
        filterable: events.length > 0,
        filterOptions: events,
      },
      {
        id: "status",
        headerName: labels.status,
        type: "list",
        filterOptions: statuses,
      },
      {
        id: "details",
        headerName: labels.retries,
        type: "text",
        filterable: false,
        sortable: false,
      },
      {
        id: "createdAt",
        headerName: labels.createdAt,
        type: "dateTime",
        filterable: false,
      },
      {
        id: "completedAt",
        headerName: labels.completedAt,
        type: "dateTime",
        filterable: false,
      },
    ];
    return h.div.class("min-w-0").children(
      DataTable(h, {
        props: {
          label: labels.payload,
          locale,
          columnDefs: columns,
          initialState: { columnVisibility: { id: false } },
          state: {
            page: query.page,
            pageSize: query.pageSize,
            globalFilter: query.globalFilter ?? query.search,
            sort: query.sort,
            filters: query.filters ?? [
              ...(query.event
                ? [
                    {
                      id: "event",
                      kind: "values" as const,
                      values: [query.event] as const,
                    },
                  ]
                : []),
              ...(query.status
                ? [
                    {
                      id: "status",
                      kind: "values" as const,
                      values: [query.status] as const,
                    },
                  ]
                : []),
            ],
          },
          status: {
            loading: h.props.status === "loading",
            empty: labels.empty,
            ...(h.props.status === "error" ? { error: labels.error } : {}),
          },
          features: {
            pagination: { mode: "server", rowCount },
            ...(canExport
              ? {
                  export: {
                    baseName: "webhook-deliveries",
                    builtIn: false,
                    actions: [{ id: "csv", name: labels.export }],
                  },
                }
              : {}),
          },
          rowData: entries.map((entry) => {
            const status = webhookDeliveryStatus(entry);
            return {
              id: entry.id,
              label: entry.id,
              primaryActionId: "payload",
              actions: [{ id: "payload", name: labels.viewPayload }],
              cells: {
                id: entry.id,
                event: [
                  {
                    value: entry.event,
                    label:
                      events.find(({ value }) => value === entry.event)
                        ?.label ?? entry.event,
                  },
                ],
                status: [{ value: status, label: labels[status] }],
                details:
                  webhookDeliveryStatusDetails(entry, labels, dates) ?? null,
                createdAt: entry.createdAt.getTime(),
                completedAt: entry.completedAt?.getTime() ?? null,
              },
            };
          }),
        },
        onEmit: (event) => {
          switch (event._tag) {
            case "StateChanged":
              return Message.QueryChanged({ query: event.state });
            case "RowActionRequested":
              return event.actionId === "payload"
                ? Message.OpenPayload({ id: event.rowId })
                : undefined;
            case "ExportRequested":
              return event.actionId === "csv"
                ? Message.ExportRequested()
                : undefined;
          }
        },
      }),
      Dialog(h, {
        props: { open: selected !== undefined },
        onEmit: {
          RequestedOpen: () => undefined,
          RequestedClose: () => Message.ClosePayload(),
          Settled: () => undefined,
        },
        view: (dialog) =>
          h.div(
            dialog.portal(h.div)?.children(
              DialogBackdrop(h, dialog),
              DialogViewport(h, dialog).children(
                DialogPopup(h, dialog, {
                  class: "max-h-[calc(100svh-2rem)] sm:max-w-4xl",
                }).children(
                  DialogTitle(h, dialog).children(labels.payload),
                  selected &&
                    links?.[selected.id]?.map(({ href, label }) =>
                      h.a
                        .key(href)
                        .class("underline underline-offset-4")
                        .attr("href", href)
                        .children(label),
                    ),
                  h.pre
                    .class(
                      "min-h-0 overflow-auto rounded-md bg-muted p-4 text-sm",
                    )
                    .children(
                      h.code.children(
                        JSON.stringify(selected?.data ?? null, null, 2),
                      ),
                    ),
                  dialog
                    .initialFocus(
                      dialog.close(
                        h.button.class(buttonVariants({ variant: "outline" })),
                      ),
                    )
                    .children(labels.close),
                ),
              ),
            ),
          ),
      }),
    );
  },
});
