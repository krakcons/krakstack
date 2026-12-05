"use client";

import {
  Captions,
  File,
  FileAudio,
  FileImage,
  FileText,
  FileVideo,
  FolderOpen,
  X,
} from "lucide-react";
import {
  useId,
  useLayoutEffect,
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
import {
  VirtualizedCombobox,
  type VirtualizedComboboxOption,
} from "@/components/virtualized-combobox/react";
import { UploadSession, type AssetUploadOptions } from "./upload";

export type { AssetPublication, AssetUploadOptions } from "./upload";

export type AssetKind = "document" | "image" | "video" | "caption";

export interface AssetInputItem {
  id: string;
  name: string;
  mimeType: string;
}

const defaultMessages = {
  en: {
    placeholder: "Choose asset",
    multiplePlaceholder: "Choose assets",
    empty: "No assets found.",
    selected: "Selected asset",
    remove: "Remove asset",
  },
  fr: {
    placeholder: "Choisir un fichier existant",
    multiplePlaceholder: "Choisir des fichiers existants",
    empty: "Aucun fichier trouvé.",
    selected: "Fichier sélectionné",
    remove: "Retirer le fichier",
  },
};

interface CommonProps {
  label: string;
  disabled?: boolean;
  locale?: string;
  messages?: Record<string, Partial<typeof defaultMessages.en>>;
}

type LibraryProps<Context> = {
  assets: readonly AssetInputItem[];
  kind?: AssetKind;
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
        uploader: AssetUploadOptions<Context>;
      }
  );

const assetKind = (mimeType: string): AssetKind => {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType === "text/vtt") return "caption";
  return "document";
};

const assetIcon = (mimeType: string) => {
  if (mimeType.startsWith("audio/")) return FileAudio;
  switch (assetKind(mimeType)) {
    case "image":
      return FileImage;
    case "video":
      return FileVideo;
    case "caption":
      return Captions;
    case "document":
      return FileText;
  }
};

export const AssetInput = <Context,>(props: AssetInputProps<Context>) => {
  const {
    assets,
    kind,
    label,
    onChange,
    uploader,
    uploadAction,
    disabled,
    locale: localeOverride,
    messages,
    multiple,
  } = props;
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
  const language = locale.split("-")[0] ?? locale;
  const labels = {
    ...(language === "fr" ? defaultMessages.fr : defaultMessages.en),
    ...messages?.[language],
    ...messages?.[locale],
  };
  const library = new Map(assets?.map((asset) => [asset.id, asset]));
  const assetDetails = (id: string) =>
    library.get(id) ?? published.find((asset) => asset.id === id);
  const items: VirtualizedComboboxOption<AssetInputItem>[] = (assets ?? [])
    .filter((asset) => !kind || assetKind(asset.mimeType) === kind)
    .map((asset) => ({ value: asset.id, label: asset.name, data: asset }));
  const selectedIds = props.multiple
    ? (props.value ?? [])
    : props.value
      ? [props.value]
      : [];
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
    itemHeight: 44,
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
    renderItem: (item: VirtualizedComboboxOption<AssetInputItem>) => {
      const Icon = item.data ? assetIcon(item.data.mimeType) : File;
      return (
        <Attachment
          size="sm"
          className="w-full min-w-0 flex-nowrap border-0 bg-transparent has-data-[slot=attachment-content]:p-0 has-data-[slot=attachment-media]:p-0"
        >
          <AttachmentMedia>
            <Icon aria-hidden="true" />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{item.label}</AttachmentTitle>
            {item.data?.mimeType && (
              <AttachmentDescription>
                {item.data.mimeType}
              </AttachmentDescription>
            )}
          </AttachmentContent>
        </Attachment>
      );
    },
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

    return (
      <Attachment key={assetId} className={multiple ? undefined : "w-full"}>
        <AttachmentMedia>
          <File aria-hidden="true" />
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
    <Field aria-labelledby={`${id}-label`}>
      <FieldTitle id={`${id}-label`}>{label}</FieldTitle>
      {multiple && attachments.length > 0 ? (
        <AttachmentGroup>{attachments}</AttachmentGroup>
      ) : (
        attachments
      )}
      {uploader && !disabled ? (
        <UploadSession
          {...uploader}
          actions={picker}
          selectsAsset={assets !== undefined}
          showPicker={showPicker}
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
            uploader.onPublished?.(assetId, uploaded);
          }}
        />
      ) : (
        showPicker && picker
      )}
      {showPicker && !uploader && !disabled && uploadAction}
    </Field>
  );
};
