"use client";

import { Download, Link2, RefreshCw, Trash2 } from "lucide-react";
import { Component, View } from "effect/ui";
import { Layer } from "effect";
import { useMemo } from "react";
import { AssetInput } from "../asset-input/react";
import { libraryUpload } from "../asset-input/index";
import { UploadSession } from "../asset-input/upload";
import { useAssetLibrary } from "../../services/assets/use-library";
import type { AssetLibraryRuntime } from "../../services/assets/library";
import { FileTypeIcon } from "@/components/file-input/react";
import { formatBytes } from "@/components/data-table/index";
import {
  DataTable,
  type DataTableColDef,
  type DataTableRowAction,
  type DataTableStatus,
} from "@/components/ui/data-table";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CopyButton } from "@/components/copy-button/react";
import { WriteClipboard } from "@/components/copy-button/index";
import { useModel } from "@/lib/effect-ui-adapter/use-model";
import {
  assetCopyUrl,
  assetNameReference,
  AssetTableMessage,
  assetTableBehaviours,
  assetTableMessages,
  assetTableOptions,
  assetTableManagementOptions,
  assetTableManagementBehaviours,
  AssetTableManagementMessage,
  RemoveAssetRows,
  assetUrl,
} from "./index";
import type { AssetTableItem, AssetTableSharedProps } from "./schema";

export type { AssetTableItem } from "./schema";
export { useAssetLibrary } from "../../services/assets/use-library";

export interface AssetTableProps<
  T extends AssetTableItem = AssetTableItem,
> extends Omit<AssetTableSharedProps, "assets"> {
  assets: readonly T[];
  status?: DataTableStatus;
  onDownload?: (asset: T) => void;
  onCopyLink?: (asset: T) => void;
  onReplace?: (asset: T) => void;
  onDelete?: (asset: T) => void;
  onDeleteSelected?: (assets: T[]) => void;
}

export type ConnectedAssetTableProps = Omit<AssetTableProps, "assets"> & {
  assets?: undefined;
  runtime: AssetLibraryRuntime;
  access: NonNullable<AssetTableSharedProps["access"]>;
};

const managementModel = Component.define(assetTableManagementOptions).make({
  ...assetTableManagementBehaviours,
  view: () => View.text(""),
});

const ConnectedAssetTable = ({
  runtime,
  access,
  ...props
}: ConnectedAssetTableProps) => {
  const library = useAssetLibrary(runtime, access);
  const component = useMemo(
    () =>
      managementModel.pipe(
        Component.provide(
          RemoveAssetRows.layer.pipe(Layer.provideMerge(runtime.layer)),
        ),
      ),
    [runtime],
  );
  const { model, send } = useModel(component, {});
  const locale = useKrakstackLocale(props.locale);
  const labels = assetTableMessages(locale, props.messages);
  const rows = library.data?.items ?? [];
  const replacement = rows.find(({ id }) => id === model.replaceId);
  const replace = (id: string | null) =>
    send(AssetTableManagementMessage.Replace({ id }));
  const remove = (ids: readonly string[]) =>
    send(AssetTableManagementMessage.Delete({ ids }));
  const canDelete = access.permissions.includes("delete") && !model.deleting;
  return (
    <div className="grid gap-4">
      {replacement && access.permissions.includes("update") && (
        <UploadSession
          key={replacement.id}
          {...libraryUpload(runtime.runPromise, locale, replacement.id)}
          title={`${labels.replace}: ${replacement.name}`}
          locale={locale}
          selectsAsset={false}
          showPicker={false}
          onReplacementClose={() => replace(null)}
        />
      )}
      {access.permissions.includes("create") && (
        <AssetInput
          label={labels.title}
          locale={locale}
          runtime={runtime}
          access={access}
          multiple
        />
      )}
      {model.failed && (
        <p role="alert" className="text-destructive text-sm">
          {labels.deleteFailed}
        </p>
      )}
      <AssetTableView
        {...props}
        assets={rows}
        status={{
          loading:
            access.permissions.includes("list") &&
            (library.status === "idle" || library.status === "loading"),
          error: library.status === "failed" ? labels.loadFailed : undefined,
          ...props.status,
        }}
        onReplace={
          props.onReplace ??
          (access.permissions.includes("update")
            ? ({ id }) => replace(id)
            : undefined)
        }
        onDelete={
          props.onDelete ?? (canDelete ? ({ id }) => remove([id]) : undefined)
        }
        onDeleteSelected={
          props.onDeleteSelected ??
          (canDelete ? (items) => remove(items.map(({ id }) => id)) : undefined)
        }
      />
    </div>
  );
};

export function AssetTable<T extends AssetTableItem>(
  props: AssetTableProps<T>,
): React.JSX.Element;
export function AssetTable(props: ConnectedAssetTableProps): React.JSX.Element;
export function AssetTable<T extends AssetTableItem>(
  props: AssetTableProps<T> | ConnectedAssetTableProps,
) {
  return "runtime" in props ? (
    <ConnectedAssetTable key={props.access.scopeKey} {...props} />
  ) : (
    <AssetTableView {...props} />
  );
}

const tableModel = Component.define(assetTableOptions)
  .make({ ...assetTableBehaviours, view: () => View.text("") })
  .pipe(Component.provide(WriteClipboard.browser));

const AssetTableView = <T extends AssetTableItem>({
  assets,
  status,
  locale: localeOverride,
  timeZone,
  messages,
  onDownload,
  onCopyLink,
  onReplace,
  onDelete,
  onDeleteSelected,
}: AssetTableProps<T>) => {
  const locale = useKrakstackLocale(localeOverride);
  const labels = assetTableMessages(locale, messages);
  const { model, send } = useModel(tableModel, { assets });
  const dialogAsset = assets.find(({ id }) => id === model.copyLinkAssetId);
  const url = dialogAsset && assetUrl(dialogAsset);
  const dialogUrl = url && assetCopyUrl(url);
  const dateOptions = {
    timeZone,
    dateStyle: "medium",
    timeStyle: "short",
  } as const;
  const columns: DataTableColDef<T>[] = [
    { colId: "id", valueGetter: ({ data }) => data.id, headerName: labels.id },
    {
      colId: "name",
      valueGetter: ({ data }) => data.name,
      headerName: labels.name,
      minWidth: 160,
      type: "reference",
      typeOptions: {
        imageVariant: "square",
        getItem: (asset) => ({
          ...assetNameReference(asset),
          fallbackIcon: <FileTypeIcon mimeType={asset.mimeType} />,
        }),
      },
    },
    {
      colId: "mimeType",
      valueGetter: ({ data }) => data.mimeType,
      headerName: labels.type,
      type: "text",
      display: "badge",
      typeOptions: {
        options: Array.from(new Set(assets.map(({ mimeType }) => mimeType)))
          .filter(Boolean)
          .map((value) => ({ value, icon: <FileTypeIcon mimeType={value} /> })),
      },
    },
    {
      colId: "byteSize",
      valueGetter: ({ data }) => data.byteSize,
      headerName: labels.size,
      cellRenderer: ({ data }) => formatBytes(data.byteSize, locale),
    },
    {
      colId: "createdAt",
      valueGetter: ({ data }) => data.createdAt,
      headerName: labels.created,
      type: "dateTime",
      typeOptions: dateOptions,
    },
    {
      colId: "updatedAt",
      valueGetter: ({ data }) => data.updatedAt,
      headerName: labels.updated,
      type: "dateTime",
      typeOptions: dateOptions,
    },
  ];
  const actions: DataTableRowAction<T>[] = [];
  const hasAssetUrl = assets.some(assetUrl);
  if (onDownload || hasAssetUrl)
    actions.push({
      id: "download",
      name: labels.download,
      icon: <Download />,
      visible: (asset) => Boolean(onDownload || assetUrl(asset)),
      onClick:
        onDownload ??
        (({ id }) =>
          send(
            AssetTableMessage.BuiltinRequested({
              action: "download",
              assetId: id,
            }),
          )),
    });
  if (onCopyLink || hasAssetUrl)
    actions.push({
      id: "copyLink",
      name: labels.copyLink,
      icon: <Link2 />,
      visible: (asset) => Boolean(onCopyLink || assetUrl(asset)),
      onClick:
        onCopyLink ??
        (({ id }) =>
          send(
            AssetTableMessage.BuiltinRequested({
              action: "copyLink",
              assetId: id,
            }),
          )),
    });
  if (onReplace)
    actions.push({
      id: "replace",
      name: labels.replace,
      icon: <RefreshCw />,
      onClick: onReplace,
    });
  if (onDelete)
    actions.push({
      id: "delete",
      name: labels.delete,
      icon: <Trash2 />,
      variant: "destructive",
      onClick: onDelete,
    });

  return (
    <>
      <DataTable
        columnDefs={columns}
        rowData={assets}
        getRowId={(asset) => asset.id}
        initialState={{ columnVisibility: { id: false } }}
        locale={locale}
        status={{ empty: labels.empty, ...status }}
        features={{
          gallery: false,
          search: true,
          sorting: true,
          pagination: { mode: "client" },
          columnVisibility: true,
          export: { baseName: "assets" },
          rowActions: actions.length > 0 ? { items: actions } : false,
          selection: onDeleteSelected
            ? {
                bulkActions: {
                  items: [
                    {
                      id: "delete",
                      name: labels.deleteSelected,
                      icon: <Trash2 />,
                      variant: "destructive",
                      onClick: onDeleteSelected,
                    },
                  ],
                },
              }
            : false,
        }}
      />
      <p role="status" className="sr-only">
        {model.copied ? labels.linkCopied : ""}
      </p>
      <Dialog
        open={Boolean(dialogAsset && dialogUrl)}
        onOpenChange={(open) => {
          if (!open) send(AssetTableMessage.Dismiss());
        }}
      >
        {dialogAsset && dialogUrl && (
          <DialogContent
            showCloseButton={false}
            className="max-h-[85dvh] min-w-0 overflow-y-auto"
          >
            <DialogHeader>
              <DialogTitle className="break-words">
                {dialogAsset.name}
              </DialogTitle>
              <DialogDescription>
                {labels.copyLinkUnavailable}
              </DialogDescription>
            </DialogHeader>
            <div className="flex min-w-0 items-center gap-2">
              <input
                aria-label={labels.copyLink}
                className="bg-background min-w-0 flex-1 rounded-md border px-2 py-1"
                readOnly
                value={dialogUrl}
              />
              <CopyButton
                value={dialogUrl}
                aria-label={labels.copyLink}
                locale={locale}
              />
            </div>
            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" />}>
                {labels.close}
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
};
