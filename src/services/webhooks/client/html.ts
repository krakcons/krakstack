import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Dialog, Select } from "effect/ui/kit";
import { Clock, FileJson } from "lucide";
import { Button, buttonVariants } from "@/components/effectcn/button";
import {
  DialogBackdrop,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { Input } from "@/components/effectcn/input";
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectPopup,
  SelectPositioner,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectTrigger,
  SelectValue,
} from "@/components/effectcn/select";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Pagination } from "@/components/pagination/html";
import { Check, X, createLucideIcon } from "@/lib/lucide-effect";
import {
  webhookDeliveryMessages,
  webhookDeliveryStatus,
  webhookDeliveryStatusDetails,
  webhookDeliveryTableBehaviours,
  WebhookDeliveryTableMessage as Message,
  webhookDeliveryTableOptions,
} from "./index";
import { WebhookDeliveryRowSchema } from "./schema";

const ClockIcon = createLucideIcon(Clock);
const JsonIcon = createLucideIcon(FileJson);
const isStatus = Schema.is(WebhookDeliveryRowSchema.fields.status);
export type WebhookDeliveryTableProps =
  typeof webhookDeliveryTableOptions.props.Type;
export type { WebhookDeliveryQuery, WebhookDeliveryRow } from "./schema";

/** Entries are a server page. The host handles query, export and authorized links. */
export const WebhookDeliveryTable = Html.component({
  ...webhookDeliveryTableOptions,
  reads: { locale: krakstackLocaleRead },
}).make({
  ...webhookDeliveryTableBehaviours,
  view: (h, { selectedId, openFilter }) => {
    const props = h.props;
    const { query, entries, rowCount } = props;
    const locale = props.locale ?? h.reads.locale?.locale ?? "en";
    const labels = webhookDeliveryMessages(locale, props.messages);
    const dates = new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    });
    const selected = entries.find(({ id }) => id === selectedId);
    const filter = (
      key: "event" | "status",
      label: string,
      all: string,
      items: readonly { readonly value: string; readonly label: string }[],
      onPick: (value: string) => typeof Message.Type,
    ) => {
      const options = [{ value: "", label: all }, ...items];
      return Select(h, {
        key,
        props: {
          open: openFilter === key,
          value: query[key] ?? "",
          items: options,
          placeholder: all,
          alignItemWithTrigger: false,
          modal: false,
        },
        onEmit: {
          RequestedOpen: () => Message.OpenFilter({ filter: key }),
          RequestedClose: () => Message.CloseFilter({ filter: key }),
          Picked: ({ value }) =>
            typeof value === "string" ? onPick(value) : undefined,
          Settled: () => undefined,
        },
        view: (select) =>
          h.div.children(
            SelectTrigger(h, select)
              .attr("aria-label", label)
              .children(SelectValue(h, select), SelectIcon(h, select)),
            SelectPositioner(h, select).children(
              SelectPopup(h, select).children(
                SelectScrollUpArrow(h, select),
                SelectList(h, select).children(
                  options.map(({ value, label }) =>
                    SelectItem(h, select, { value }).children(
                      SelectItemText(h, select).children(label),
                      SelectItemIndicator(h, select, { value }),
                    ),
                  ),
                ),
                SelectScrollDownArrow(h, select),
              ),
            ),
          ),
      });
    };
    return h.section.class("grid gap-3").children(
      h.div.class("flex flex-wrap items-center gap-2").children(
        Input(h, {
          class: "w-auto",
          props: { value: query.search ?? "" },
          onUpdate: ({ value }) =>
            Message.QueryChanged({
              query: { ...query, page: 0, search: value || undefined },
            }),
        }).attrs({
          type: "search",
          "aria-label": labels.search,
          placeholder: labels.search,
        }),
        props.events &&
          props.events.length > 0 &&
          filter(
            "event",
            labels.event,
            labels.allEvents,
            props.events,
            (value) =>
              Message.QueryChanged({
                query: { ...query, page: 0, event: value || undefined },
              }),
          ),
        filter(
          "status",
          labels.status,
          labels.allStatuses,
          (["pending", "success", "failed"] as const).map((value) => ({
            value,
            label: labels[value],
          })),
          (value) =>
            Message.QueryChanged({
              query: {
                ...query,
                page: 0,
                status: isStatus(value) ? value : undefined,
              },
            }),
        ),
        props.canExport &&
          Button(h, {
            variant: "outline",
            props: { type: "button" },
            onPress: Message.ExportRequested(),
          }).children(labels.export),
      ),
      props.status === "loading" &&
        h.p.attr("role", "status").class("text-sm").children(labels.loading),
      props.status === "error" &&
        h.p
          .attr("role", "alert")
          .class("text-sm text-destructive")
          .children(labels.error),
      h.div.class("overflow-x-auto rounded-md border").children(
        h.table
          .class("w-full text-left text-sm")
          .attr("aria-busy", props.status === "loading" ? "true" : "false")
          .children(
            h.thead
              .class("border-b bg-muted/50")
              .children(
                h.tr(
                  h.th.class("p-3").attr("scope", "col").children(labels.event),
                  h.th
                    .class("p-3")
                    .attr("scope", "col")
                    .children(labels.status),
                  Boolean(props.links) &&
                    h.th
                      .class("p-3")
                      .attr("scope", "col")
                      .children(labels.links),
                  h.th
                    .class("p-3")
                    .attr("scope", "col")
                    .children(labels.payload),
                  h.th
                    .class("p-3")
                    .attr("scope", "col")
                    .children(labels.createdAt),
                  h.th
                    .class("p-3")
                    .attr("scope", "col")
                    .children(labels.completedAt),
                ),
              ),
            h.tbody.class("divide-y").children(
              entries.map((entry) => {
                const status = webhookDeliveryStatus(entry);
                return h.tr.key(entry.id).children(
                  h.td
                    .class("p-3")
                    .children(
                      props.events?.find(({ value }) => value === entry.event)
                        ?.label ?? entry.event,
                    ),
                  h.td.class("p-3").children(
                    h.span
                      .class("flex items-center gap-2 font-medium")
                      .children(
                        status === "failed"
                          ? X(h, {
                              size: 16,
                              className: "text-destructive",
                            })
                          : status === "success"
                            ? Check(h, { size: 16 })
                            : ClockIcon(h, { size: 16 }),
                        labels[status],
                      ),
                    h.p
                      .class("text-muted-foreground text-xs")
                      .children(
                        webhookDeliveryStatusDetails(entry, labels, dates),
                      ),
                  ),
                  Boolean(props.links) &&
                    h.td
                      .class("p-3")
                      .children(
                        props.links?.[entry.id]?.map(({ href, label }) =>
                          h.a
                            .key(href)
                            .class("block underline underline-offset-4")
                            .attr("href", href)
                            .children(label),
                        ),
                      ),
                  h.td.class("p-3").children(
                    Button(h, {
                      variant: "outline",
                      size: "sm",
                      props: { type: "button" },
                      onPress: Message.OpenPayload({ id: entry.id }),
                    }).children(JsonIcon(h, { size: 16 }), labels.viewPayload),
                  ),
                  h.td.class("p-3").children(dates.format(entry.createdAt)),
                  h.td
                    .class("p-3")
                    .children(
                      entry.completedAt ? dates.format(entry.completedAt) : "—",
                    ),
                );
              }),
            ),
          ),
        entries.length === 0 &&
          props.status !== "loading" &&
          props.status !== "error" &&
          h.p.class("p-6 text-center text-sm").children(labels.empty),
      ),
      Pagination(h, {
        props: {
          locale,
          page: query.page,
          pageSize: query.pageSize,
          totalRows: rowCount,
          pageCount: Math.ceil(rowCount / query.pageSize),
        },
        onEmit: {
          PageChanged: ({ page }) =>
            Message.QueryChanged({ query: { ...query, page } }),
          PageSizeChanged: ({ pageSize }) =>
            Message.QueryChanged({ query: { ...query, page: 0, pageSize } }),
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
