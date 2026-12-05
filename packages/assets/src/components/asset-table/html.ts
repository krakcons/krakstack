import { Redacted, Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { Dialog } from "effect/ui/kit";
import { CopyButton, WriteClipboard } from "@/components/copy-button/html";
import { buttonVariants } from "@/components/effectcn/button";
import {
  DialogBackdrop,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { inputVariants } from "@/components/effectcn/input";
import { DataTable, type DataTableColumn } from "@/components/data-table/html";
import { fileTypeIconRenderer } from "@/components/file-input/html";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Download, Link2, RefreshCw, Trash2 } from "@/lib/lucide-effect";
import { AssetActionSchema, AssetTablePropsSchema } from "./schema";
import {
  AssetTableMessage as Message,
  assetCopyUrl,
  assetNameReference,
  assetTableBuiltinActions,
  assetTableBehaviours,
  assetTableMessages,
  assetTableOptions,
  assetUrl,
} from "./index";

export { AssetTableEvents } from "./index";

const actionIcons = {
  download: Download,
  copyLink: Link2,
  replace: RefreshCw,
  delete: Trash2,
};

const props = AssetTablePropsSchema.mapFields((fields) => ({
  ...fields,
  actions: Schema.optionalKey(Schema.Array(AssetActionSchema)),
  bulkDelete: Schema.optionalKey(Schema.Boolean),
  status: Schema.optionalKey(
    Schema.Struct({
      loading: Schema.optionalKey(Schema.Boolean),
      error: Schema.optionalKey(Schema.String),
      empty: Schema.optionalKey(Schema.String),
    }),
  ),
})).annotate({ identifier: "AssetTableHtmlProps" });
export type AssetTableProps = typeof props.Type;
export type { AssetTableItem } from "./schema";

export const AssetTable = Html.component({
  ...assetTableOptions,
  props,
  reads: { localeConfig: krakstackLocaleRead },
})
  .make({
    ...assetTableBehaviours,
    view: (h, model) => {
      const {
        assets,
        messages,
        status,
        actions = [],
        bulkDelete,
        timeZone,
      } = h.props;
      const locale = h.props.locale ?? h.reads.localeConfig?.locale ?? "en";
      const labels = assetTableMessages(locale, messages);
      const dateOptions = {
        timeZone,
        dateStyle: "medium",
        timeStyle: "short",
      } as const;
      const columns: DataTableColumn[] = [
        { id: "id", headerName: labels.id, type: "text" },
        {
          id: "name",
          headerName: labels.name,
          type: "reference",
          minWidth: 160,
          typeOptions: {
            imageVariant: "square",
            fallbackIcons: Object.fromEntries(
              assets.map(({ id, mimeType }) => [
                id,
                fileTypeIconRenderer(mimeType),
              ]),
            ),
          },
        },
        {
          id: "mimeType",
          headerName: labels.type,
          type: "text",
          display: "badge",
          typeOptions: {
            options: [...new Set(assets.map(({ mimeType }) => mimeType))]
              .filter(Boolean)
              .map((value) => ({ value, icon: fileTypeIconRenderer(value) })),
          },
        },
        {
          id: "byteSize",
          headerName: labels.size,
          type: "number",
          typeOptions: { format: "bytes" },
        },
        {
          id: "createdAt",
          headerName: labels.created,
          type: "dateTime",
          typeOptions: dateOptions,
        },
        {
          id: "updatedAt",
          headerName: labels.updated,
          type: "dateTime",
          typeOptions: dateOptions,
        },
      ];
      const dialogAsset = assets.find(({ id }) => id === model.copyLinkAssetId);
      const url = dialogAsset && assetUrl(dialogAsset);
      const dialogUrl = url && assetCopyUrl(url);
      return h.div.class("min-w-0").children(
        DataTable(h, {
          props: {
            label: labels.title,
            locale,
            columnDefs: columns,
            rowData: assets.map((asset) => {
              const { id, name, mimeType, byteSize, createdAt, updatedAt } =
                asset;
              return {
                id,
                label: name,
                actions: [
                  ...new Set([
                    ...(assetUrl(asset) ? assetTableBuiltinActions : []),
                    ...actions,
                  ]),
                ].map((action) => ({
                  id: action,
                  name: labels[action],
                  icon: actionIcons[action],
                  variant:
                    action === "delete"
                      ? ("destructive" as const)
                      : ("default" as const),
                })),
                cells: {
                  id,
                  name: assetNameReference(asset),
                  mimeType,
                  byteSize,
                  createdAt: createdAt.toISOString(),
                  updatedAt: updatedAt.toISOString(),
                },
              };
            }),
            initialState: { columnVisibility: { id: false } },
            status: { empty: labels.empty, ...status },
            search: true,
            features: {
              pagination: { mode: "client" },
              columnVisibility: true,
              export: { baseName: "assets" },
            },
            selection: bulkDelete
              ? {
                  bulkActions: [
                    {
                      id: "delete",
                      name: labels.deleteSelected,
                      variant: "destructive",
                    },
                  ],
                }
              : undefined,
          },
          onEmit: (event) => {
            if (
              event._tag === "RowActionRequested" &&
              Schema.is(AssetActionSchema)(event.actionId)
            )
              return (
                actions.includes(event.actionId)
                  ? Message.ActionRequested
                  : Message.BuiltinRequested
              )({
                action: event.actionId,
                assetId: event.rowId,
              });
            if (
              event._tag === "BulkActionRequested" &&
              event.actionId === "delete"
            )
              return Message.DeleteSelected({ assetIds: event.rowIds });
          },
        }),
        h.p
          .attr("role", "status")
          .class("sr-only")
          .children(model.copied ? labels.linkCopied : ""),
        dialogAsset &&
          dialogUrl &&
          Dialog(h, {
            props: { open: true },
            onEmit: (event) =>
              event._tag === "RequestedClose" ? Message.Dismiss() : undefined,
            view: (dialog) =>
              h.div.children(
                dialog.portal(h.div.class("relative z-50"))?.children(
                  DialogBackdrop(h, dialog),
                  DialogViewport(h, dialog).children(
                    DialogPopup(h, dialog, {
                      class: "min-w-0 overflow-y-auto",
                    }).children(
                      DialogHeader(h).children(
                        DialogTitle(h, dialog)
                          .class("break-words")
                          .children(dialogAsset.name),
                        DialogDescription(h, dialog).children(
                          labels.copyLinkUnavailable,
                        ),
                      ),
                      h.div.class("flex min-w-0 items-center gap-2").children(
                        h.input
                          .class(inputVariants())
                          .attrs({
                            "aria-label": labels.copyLink,
                            readonly: "",
                          })
                          .value(dialogUrl),
                        CopyButton(h, {
                          props: {
                            value: Redacted.make(dialogUrl),
                            accessibleLabel: labels.copyLink,
                            locale,
                          },
                        }),
                      ),
                      dialog
                        .close(
                          h.button
                            .class(buttonVariants({ variant: "outline" }))
                            .attr("type", "button"),
                        )
                        .children(labels.close),
                    ),
                  ),
                ),
              ),
          }),
      );
    },
  })
  .pipe(Component.provide(WriteClipboard.browser));
