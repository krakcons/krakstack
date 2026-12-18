"use client";

import { Download, Link2, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { Component } from "effect/ui";
import { Layer } from "effect";
import { AsyncResult } from "effect/reactivity";
import { useMemo, type JSX } from "react";
import { libraryUpload } from "../../asset-input/index";
import { AssetDialogCloseIcon, UploadSession } from "../../asset-input/upload";
import type { AssetLibraryRuntime } from "../../../library";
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
import { Input } from "@/components/ui/input";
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
import { React } from "@/lib/effect-ui-adapter/react";
import {
  assetCopyUrl,
  assetNameReference,
  AssetTableMessage,
  assetTableBehaviours,
  assetTableMessages,
  assetTableOptions,
  assetTableManagementOptions,
  assetTableManagementBehaviours,
  assetTableLibraryOptions,
  assetTableLibraryBehaviours,
  AssetTableManagementMessage,
  assetTableManagementLayer,
  assetUrl,
} from "../index";
import type { AssetTableItem, AssetTableSharedProps } from "../schema";
import { assetTableClasses } from "../classes";

export type { AssetTableItem } from "../schema";
export { useAssetLibrary } from "../../../react/use-library";

export interface AssetTableProps<
  T extends AssetTableItem = AssetTableItem,
> extends Omit<AssetTableSharedProps, "assets"> {
  assets: readonly T[];
  status?: DataTableStatus;
  onDownload?: (asset: T) => void;
  onCopyLink?: (asset: T) => void;
  onEdit?: (asset: T) => void;
  onReplace?: (asset: T) => void;
  onDelete?: (asset: T) => void;
  onDeleteSelected?: (assets: T[]) => void;
}

export type ConnectedAssetTableProps = Omit<AssetTableProps, "assets"> & {
  assets?: undefined;
  runtime: AssetLibraryRuntime;
  access: NonNullable<AssetTableSharedProps["access"]>;
};

const managementModel = React.component(assetTableManagementOptions).make(
  assetTableManagementBehaviours,
);
const libraryModel = React.component(assetTableLibraryOptions).make(
  assetTableLibraryBehaviours,
);

const ConnectedAssetTable = ({
  runtime,
  access,
  ...props
}: ConnectedAssetTableProps) => {
  const canList = access.permissions.includes("list");
  const showFiles = access.permissions.includes("read");
  // Only restart the read when its grants change; management commands stay mounted.
  const library = useMemo(
    () => libraryModel.pipe(Component.provide(runtime.layer)),
    [runtime, canList, showFiles],
  );
  const component = useMemo(
    () =>
      managementModel.pipe(
        Component.provide(
          assetTableManagementLayer.pipe(Layer.provideMerge(runtime.layer)),
        ),
      ),
    [runtime],
  );
  const { queries } = React.useView(library, { access });
  const { model, send } = React.useView(component, {});
  const result = queries?.library ?? AsyncResult.initial();
  const locale = useKrakstackLocale(props.locale);
  const labels = assetTableMessages(locale, props.messages);
  const rows =
    canList && AsyncResult.isSuccess(result) ? result.value.items : [];
  const replacement = rows.find(({ id }) => id === model.replaceId);
  const replace = (id: string | null) =>
    send(AssetTableManagementMessage.Replace({ id }));
  const remove = (ids: readonly string[]) =>
    send(AssetTableManagementMessage.Delete({ ids }));
  const hasDeleteAccess = access.permissions.includes("delete");
  const canDelete = hasDeleteAccess && !model.deleting;
  const canUpdate = access.permissions.includes("update");
  const edit = canUpdate ? model.edit : null;
  const saving = edit?.status === "saving";
  const closeEdit = () => send(AssetTableManagementMessage.CloseEdit());
  const table = (
    <AssetTableView
      {...props}
      assets={rows}
      status={{
        loading: canList && AsyncResult.isInitial(result),
        error:
          canList && AsyncResult.isFailure(result)
            ? labels.loadFailed
            : undefined,
        ...props.status,
      }}
      onEdit={
        props.onEdit ??
        (canUpdate
          ? ({ id, name }) =>
              send(AssetTableManagementMessage.Edit({ id, name }))
          : undefined)
      }
      onReplace={
        props.onReplace ?? (canUpdate ? ({ id }) => replace(id) : undefined)
      }
      onDelete={
        props.onDelete ?? (canDelete ? ({ id }) => remove([id]) : undefined)
      }
      onDeleteSelected={
        props.onDeleteSelected ??
        (hasDeleteAccess
          ? (items) => remove(items.map(({ id }) => id))
          : undefined)
      }
    />
  );
  return (
    <div className="grid gap-4">
      {replacement && canUpdate && (
        <UploadSession
          key={replacement.id}
          {...libraryUpload(runtime.runPromise, locale, replacement.id)}
          title={`${labels.replace}: ${replacement.name}`}
          locale={locale}
          selectsAsset={false}
          showPicker={false}
          dialogCloseIcon={props.dialogCloseIcon}
          onReplacementClose={() => replace(null)}
        />
      )}
      <Dialog
        open={Boolean(edit)}
        onOpenChange={(open) => !open && closeEdit()}
      >
        {edit && (
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>{labels.edit}</DialogTitle>
              <DialogDescription>{labels.renameDescription}</DialogDescription>
            </DialogHeader>
            <form
              className="grid gap-4"
              aria-busy={saving}
              onSubmit={(event) => {
                event.preventDefault();
                send(AssetTableManagementMessage.SaveName());
              }}
            >
              <Input
                aria-label={labels.name}
                aria-invalid={edit.status === "invalid"}
                value={edit.name}
                disabled={saving}
                onChange={(event) =>
                  send(
                    AssetTableManagementMessage.ChangeName({
                      name: event.target.value,
                    }),
                  )
                }
              />
              {(edit.status === "invalid" || edit.status === "failed") && (
                <p role="alert" className="text-destructive text-sm">
                  {edit.status === "invalid"
                    ? labels.renameInvalid
                    : labels.renameFailed}
                </p>
              )}
              <DialogFooter>
                {!props.dialogCloseIcon && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeEdit}
                    disabled={saving}
                  >
                    {labels.close}
                  </Button>
                )}
                <Button type="submit" disabled={saving}>
                  {labels.save}
                </Button>
              </DialogFooter>
            </form>
            {props.dialogCloseIcon && !saving && (
              <AssetDialogCloseIcon label={labels.close} />
            )}
          </DialogContent>
        )}
      </Dialog>
      {model.failed && (
        <p role="alert" className="text-destructive text-sm">
          {labels.deleteFailed}
        </p>
      )}
      {access.permissions.includes("create") ? (
        <UploadSession
          {...libraryUpload(runtime.runPromise, locale)}
          title={labels.title}
          locale={locale}
          multiple
          selectsAsset={false}
          showPicker
          uploadTrigger="button"
          dialogCloseIcon={props.dialogCloseIcon}
          dropContent={table}
        />
      ) : (
        table
      )}
    </div>
  );
};

export function AssetTable<T extends AssetTableItem>(
  props: AssetTableProps<T>,
): JSX.Element;
export function AssetTable(props: ConnectedAssetTableProps): JSX.Element;
export function AssetTable<T extends AssetTableItem>(
  props: AssetTableProps<T> | ConnectedAssetTableProps,
) {
  return "runtime" in props ? (
    <ConnectedAssetTable key={props.access.scopeKey} {...props} />
  ) : (
    <AssetTableView {...props} />
  );
}

const tableModel = React.component(assetTableOptions)
  .make(assetTableBehaviours)
  .pipe(Component.provide(WriteClipboard.browser));

const AssetTableView = <T extends AssetTableItem>({
  assets,
  status,
  locale: localeOverride,
  timeZone,
  messages,
  dialogCloseIcon,
  onDownload,
  onCopyLink,
  onEdit,
  onReplace,
  onDelete,
  onDeleteSelected,
}: AssetTableProps<T>) => {
  const locale = useKrakstackLocale(localeOverride);
  const labels = assetTableMessages(locale, messages);
  const { model, send } = React.useView(tableModel, { assets });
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
  if (onEdit)
    actions.push({
      id: "edit",
      name: labels.edit,
      icon: <Pencil />,
      onClick: onEdit,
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
        classes={assetTableClasses}
        columnDefs={columns}
        rowData={assets}
        getRowId={(asset) => asset.id}
        initialState={{ columnVisibility: { id: false } }}
        locale={locale}
        status={{
          empty: labels.empty,
          ...(status?.empty === undefined && {
            emptyDescription: labels.emptyDescription,
          }),
          ...status,
        }}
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
              <DialogTitle
                className={dialogCloseIcon ? "pr-8 break-words" : "break-words"}
              >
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
            {dialogCloseIcon ? (
              <AssetDialogCloseIcon label={labels.close} />
            ) : (
              <DialogFooter>
                <DialogClose
                  render={<Button type="button" variant="outline" />}
                >
                  {labels.close}
                </DialogClose>
              </DialogFooter>
            )}
          </DialogContent>
        )}
      </Dialog>
    </>
  );
};
