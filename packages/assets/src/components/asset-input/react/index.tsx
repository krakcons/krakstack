"use client";

import { FolderOpen, X } from "lucide-react";
import { AsyncResult } from "effect/reactivity";
import { Component } from "effect/ui";
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import { Field, FieldTitle } from "@/components/ui/field";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { VirtualizedCombobox } from "@/components/virtualized-combobox/react";
import { UploadSession, type AssetUploadOptions } from "../upload";
import { FileTypeIcon } from "@/components/file-input/react";
import { assetImage } from "../../../services/assets/url";
import {
  disabledAssetListLayer,
  type AssetLibraryRuntime,
} from "../../../services/assets/library";
import { React } from "@/lib/effect-ui-adapter/react";
import {
  assetInputMessages,
  assetInputPickerBehaviours,
  assetInputPickerOptions,
  assetSelection,
  libraryUpload,
  matchesAssetKind,
} from "../index";
import type { AssetInputSharedProps, AssetInputItem } from "../schema";

export type { AssetPublication, AssetUploadOptions } from "../upload";

export type { AssetKind, AssetInputItem } from "../schema";

type CommonProps = Pick<
  AssetInputSharedProps,
  | "label"
  | "accept"
  | "disabled"
  | "locale"
  | "messages"
  | "access"
  | "replaceId"
  | "uploadTrigger"
  | "uploadMode"
  | "dialogCloseIcon"
> & {
  runtime?: AssetLibraryRuntime;
  onPublished?: (id: string) => void;
};

type LibraryProps<Context> = Pick<AssetInputSharedProps, "assets" | "kind"> & {
  uploader?: AssetUploadOptions<Context>;
  uploadAction?: ReactNode;
};

export type AssetInputProps<Context = unknown> = CommonProps &
  (
    | (LibraryProps<Context> & {
        multiple?: false;
        value: string;
        onChange: (id: string) => void;
      })
    | (LibraryProps<Context> & {
        multiple: true;
        value: readonly string[];
        onChange: (ids: string[]) => void;
      })
    | {
        assets?: never;
        kind?: never;
        value?: never;
        onChange?: never;
        uploadAction?: never;
        multiple?: boolean;
        uploader?: AssetUploadOptions<Context>;
      }
  );

const pickerModel = React.component(assetInputPickerOptions).make(
  assetInputPickerBehaviours,
);
const disabledPickerModel = pickerModel.pipe(
  Component.provide(disabledAssetListLayer),
);

export const AssetInput = <Context,>(props: AssetInputProps<Context>) => (
  <AssetInputView key={props.access?.scopeKey} {...props} />
);

const AssetInputView = <Context,>(props: AssetInputProps<Context>) => {
  const {
    assets: suppliedAssets,
    kind,
    label,
    accept,
    onChange,
    uploader: suppliedUploader,
    uploadAction,
    disabled,
    locale: localeOverride,
    messages,
    multiple,
    uploadTrigger,
    uploadMode,
    dialogCloseIcon,
  } = props;
  const { runtime, access, replaceId } = props;
  const listAccess =
    runtime &&
    suppliedAssets === undefined &&
    onChange &&
    access?.permissions.includes("list")
      ? access
      : undefined;
  const listRuntime = listAccess ? runtime : undefined;
  const showFiles = listAccess?.permissions.includes("read");
  // Discard the old snapshot before rendering with a different file grant.
  const component = useMemo(
    () =>
      listRuntime
        ? pickerModel.pipe(Component.provide(listRuntime.layer))
        : disabledPickerModel,
    [listRuntime, showFiles],
  );
  const { queries } = React.useView(component, {
    ...(listAccess && props.value !== undefined
      ? { access: listAccess, value: props.value }
      : {}),
  });
  const result = queries?.library ?? AsyncResult.initial();
  const assets =
    suppliedAssets ??
    (listAccess
      ? AsyncResult.isSuccess(result)
        ? result.value.items
        : []
      : undefined);
  const id = useId();
  const [published, setPublished] = useState<readonly AssetInputItem[]>([]);
  const pendingIds = useRef<readonly string[]>([]);
  // A batch can publish several files before the host rerenders with the new IDs.
  useLayoutEffect(() => {
    pendingIds.current = props.multiple ? (props.value ?? []) : [];
  }, [props.multiple, props.value]);
  const changeMultiple = (ids: string[]) => {
    if (props.multiple && props.onChange) {
      pendingIds.current = ids;
      props.onChange(ids);
    }
  };
  const locale = useKrakstackLocale(localeOverride);
  const connectedUploader =
    runtime && access?.permissions.includes(replaceId ? "update" : "create")
      ? libraryUpload(runtime.runPromise, locale, replaceId)
      : undefined;
  const labels = assetInputMessages(locale, messages);
  const library = new Map(assets?.map((asset) => [asset.id, asset]));
  const assetDetails = (id: string) =>
    library.get(id) ?? published.find((asset) => asset.id === id);
  const matchingAssets = (assets ?? []).filter((asset) =>
    matchesAssetKind(asset.mimeType, kind),
  );
  const items = matchingAssets.map((asset) => ({
    value: asset.id,
    label: asset.name,
    description: asset.mimeType,
    ...assetImage(asset),
    icon: <FileTypeIcon mimeType={asset.mimeType} />,
  }));
  const selectedIds = assetSelection(props.value);
  const option = (value: string) => ({
    value,
    label: assetDetails(value)?.name ?? labels.selected,
  });
  const placeholder = multiple
    ? labels.multiplePlaceholder
    : labels.placeholder;
  const pickerProps = {
    ariaLabel: placeholder,
    contentClassName: "w-80",
    disabled,
    emptyLabel: labels.empty,
    items,
    locale,
    placeholder,
    trigger: (
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        aria-label={placeholder}
      >
        <FolderOpen data-icon="inline-start" aria-hidden="true" />
        {placeholder}
      </Button>
    ),
  };
  const picker = !assets ? null : props.multiple ? (
    <VirtualizedCombobox
      {...pickerProps}
      multiple
      value={selectedIds.map(option)}
      onValueChange={(items) => changeMultiple(items.map((item) => item.value))}
    />
  ) : (
    <VirtualizedCombobox
      {...pickerProps}
      value={props.value ? option(props.value) : null}
      onValueChange={(item) => props.onChange?.(item?.value ?? "")}
    />
  );
  const showPicker = multiple || selectedIds.length === 0;
  const attachments = selectedIds.map((assetId) => {
    const selected = assetDetails(assetId);
    const imageSrc = selected && assetImage(selected).imageSrc;

    return (
      <Attachment
        key={assetId}
        className={
          multiple ? "focus-within:ring-0" : "w-full focus-within:ring-0"
        }
      >
        <AttachmentMedia variant={imageSrc ? "image" : "icon"}>
          {imageSrc ? (
            <img src={imageSrc} alt="" className="size-full object-cover" />
          ) : (
            <FileTypeIcon mimeType={selected?.mimeType ?? ""} />
          )}
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>{selected?.name ?? labels.selected}</AttachmentTitle>
          {selected?.mimeType && (
            <AttachmentDescription>{selected.mimeType}</AttachmentDescription>
          )}
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction
            type="button"
            aria-label={
              selected ? `${labels.remove}: ${selected.name}` : labels.remove
            }
            disabled={disabled}
            onClick={() =>
              props.multiple
                ? changeMultiple(
                    pendingIds.current.filter((id) => id !== assetId),
                  )
                : props.onChange?.("")
            }
          >
            <X aria-hidden="true" />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
    );
  });

  return (
    <Field className="min-w-0" aria-labelledby={`${id}-label`}>
      <FieldTitle
        id={`${id}-label`}
        className={
          uploadMode !== "inline" &&
          uploadTrigger === "button" &&
          !onChange &&
          !disabled &&
          (suppliedUploader || connectedUploader)
            ? "sr-only"
            : undefined
        }
      >
        {label}
      </FieldTitle>
      {multiple && attachments.length > 0 ? (
        <AttachmentGroup className="px-1 focus-within:mask-none">
          {attachments}
        </AttachmentGroup>
      ) : (
        attachments
      )}
      {suppliedUploader && !disabled ? (
        <UploadSession
          {...suppliedUploader}
          allowedTypes={accept}
          actions={picker}
          selectsAsset={assets !== undefined}
          showPicker={showPicker}
          uploadTrigger={uploadTrigger}
          uploadMode={uploadMode}
          dialogCloseIcon={dialogCloseIcon}
          locale={locale}
          title={label}
          multiple={multiple}
          onPublished={(assetId, uploaded) => {
            if (onChange) {
              const asset = {
                id: assetId,
                name: uploaded.name,
                mimeType: uploaded.type,
              };
              setPublished((current) => [
                ...current.filter(({ id }) => id !== assetId),
                asset,
              ]);
              if (props.multiple) {
                if (!pendingIds.current.includes(assetId))
                  changeMultiple([...pendingIds.current, assetId]);
              } else props.onChange?.(assetId);
            }
            suppliedUploader.onPublished?.(assetId, uploaded);
          }}
        />
      ) : connectedUploader && !disabled ? (
        <UploadSession
          {...connectedUploader}
          allowedTypes={accept}
          kind={kind}
          actions={picker}
          selectsAsset={onChange !== undefined}
          showPicker={showPicker}
          uploadTrigger={uploadTrigger}
          uploadMode={uploadMode}
          dialogCloseIcon={dialogCloseIcon}
          locale={locale}
          title={label}
          multiple={multiple}
          onPublished={(id) => {
            if (props.multiple)
              changeMultiple([...new Set([...pendingIds.current, id])]);
            else props.onChange?.(id);
            props.onPublished?.(id);
          }}
        />
      ) : (
        showPicker && picker
      )}
      {showPicker &&
        !suppliedUploader &&
        !connectedUploader &&
        !disabled &&
        uploadAction}
    </Field>
  );
};
