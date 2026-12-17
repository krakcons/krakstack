import { Effect, Layer, Redacted, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { AssetLibraryActions } from "../../../library";
import { Component, Query } from "effect/ui";
import { Html } from "effect/ui/html";
import { Dialog, Field, FileDrop } from "effect/ui/kit";
import { Button, buttonVariants } from "@/components/effectcn/button";
import {
  DialogBackdrop,
  DialogCloseIcon,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { FieldLabel, FieldRoot } from "@/components/effectcn/field";
import {
  FileInput,
  FileThumbnail,
  FileTypeIcon,
  fileTypeIconRenderer,
} from "@/components/file-input/html";
import { filePickerMessages } from "@/components/file-input/index";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { UploadAttachment } from "@/components/upload-attachment/html";
import { VirtualizedCombobox } from "@/components/virtualized-combobox/html";
import { FolderOpen, Upload, X } from "@/lib/lucide-effect";
import { assetImage } from "../../../url";
import {
  AssetInputMessage as Message,
  AssetInputEvents,
  assetInputBehaviours,
  assetInputMessages,
  assetInputOptions,
  assetInputPickerOptions,
  assetInputPickerBehaviours,
  assetSelection,
  assetUploadMessages,
  assetUploadLayer,
  assetUploadState,
  canCloseAssetUpload,
  matchesAssetKind,
  libraryUpload,
  assetUploadAccept,
  hasInvalidAssetFiles,
} from "../index";
import { assetDropZoneClass } from "../classes";
import type { AssetInputSharedProps } from "../schema";

export {
  AssetInputEvents,
  RunAssetUpload,
  AssetUploadResult,
  assetUploadLayer,
} from "../index";
export type { AssetPublication, AssetUploadOptions } from "../index";
export type {
  AssetInputSharedProps as AssetInputProps,
  AssetInputItem,
  AssetKind,
} from "../schema";
export { AssetInputItemSchema } from "../schema";

const props = assetInputOptions.props
  .mapFields((fields) => ({
    ...fields,
    dropZone: Schema.optionalKey(Schema.Boolean),
  }))
  .annotate({ identifier: "AssetInputHtmlProps" });

const AssetInputView = Html.component({
  ...assetInputOptions,
  props,
  slots: ["uploadAction", "dropContent"],
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...assetInputBehaviours,
  view: (h, model) => {
    const p = h.props;
    const locale = p.locale ?? h.reads.localeConfig?.locale ?? "en";
    const labels = assetInputMessages(locale, p.messages);
    const upload = p.uploader;
    const copy = assetUploadMessages(locale, upload?.messages);
    const ids = assetSelection(p.value);
    const selected = new Map(p.assets?.map((asset) => [asset.id, asset]));
    const placeholder = p.multiple
      ? labels.multiplePlaceholder
      : labels.placeholder;
    const option = (value: string) => ({
      value,
      label: selected.get(value)?.name ?? labels.selected,
    });
    const items =
      p.assets
        ?.filter(({ mimeType }) => matchesAssetKind(mimeType, p.kind))
        .map((asset) => ({
          value: asset.id,
          label: asset.name,
          description: asset.mimeType,
          icon: fileTypeIconRenderer(asset.mimeType),
          ...assetImage(asset),
        })) ?? [];
    const picker =
      p.assets &&
      VirtualizedCombobox(h, {
        props: {
          ariaLabel: placeholder,
          placeholder,
          triggerLabel: placeholder,
          triggerIcon: FolderOpen,
          emptyLabel: labels.empty,
          locale,
          disabled: p.disabled,
          items,
          contentClassName: "w-80",
          ...(p.multiple
            ? { multiple: true, value: ids.map(option) }
            : { value: ids[0] ? option(ids[0]) : null }),
        },
        onEmit: (event) =>
          event._tag === "ValueChanged"
            ? Message.Changed({ ids: assetSelection(event.value ?? undefined) })
            : undefined,
      });
    const choose = (staged: boolean) =>
      FileInput(h, {
        props: {
          id: h.id(staged ? "staged" : "file"),
          name: "",
          title: p.label,
          multiple: p.multiple,
          locale,
          accept:
            p.accept ??
            upload?.accept ??
            assetUploadAccept(p.kind, upload?.supportedTypesOnly),
          showAcceptHint: false,
          ...(staged ? { showImageThumbnails: true } : {}),
          classes:
            staged && p.uploadMode !== "inline"
              ? {
                  files:
                    "flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain scrollbar-thin *:w-64 *:max-w-full *:shrink-0",
                }
              : undefined,
          file:
            staged && !p.multiple && model.files[0]
              ? Redacted.value(model.files[0])
              : undefined,
          files:
            staged && p.multiple ? model.files.map(Redacted.value) : undefined,
        },
        slots: {
          actions: !staged || p.uploadMode === "inline" ? picker : undefined,
        },
        onEmit: (event) => {
          const files =
            event._tag === "Change"
              ? [event.file]
              : event._tag === "FilesChange"
                ? Redacted.value(event.files).map((file) => Redacted.make(file))
                : event._tag === "Clear"
                  ? []
                  : undefined;
          return (
            files &&
            (staged ? Message.SetFiles({ files }) : Message.Stage({ files }))
          );
        },
      });
    const showPicker = p.multiple || ids.length === 0;
    const inline = p.uploadMode === "inline";
    const buttonTrigger =
      !inline && p.uploadTrigger === "button" && upload && !p.disabled;
    const invalid = hasInvalidAssetFiles(
      model.files,
      p.kind,
      upload?.supportedTypesOnly,
      p.accept,
    );
    const uploadBody = () =>
      h.div.class("grid min-w-0 grid-cols-1 gap-2").children(
        model.jobs.length > 0
          ? model.jobs.map((job) => {
              const file = Redacted.value(job.file);
              return UploadAttachment(h, {
                key: String(job.id),
                props: {
                  name: file.name,
                  state: assetUploadState(job, copy),
                  locale,
                  canCancel: true,
                  canRetry: Boolean(
                    upload && !p.disabled && job.phase === "error",
                  ),
                  canRemove: inline || job.phase !== "done",
                  messages: upload?.processingLabel
                    ? { [locale]: { processing: upload.processingLabel } }
                    : undefined,
                },
                slots: { fileIcon: FileThumbnail(h, file) },
                onEmit: (event) =>
                  event._tag === "Retry"
                    ? Message.Retry({ id: job.id })
                    : Message.RemoveJob({ id: job.id }),
              });
            })
          : upload && !p.disabled && choose(true),
        invalid &&
          h.p
            .attr("role", "alert")
            .class("text-destructive text-sm")
            .children(
              p.accept || upload?.supportedTypesOnly
                ? copy.unsupportedType
                : copy.kindError,
            ),
      );
    const confirm =
      upload &&
      !p.disabled &&
      !model.jobs.length &&
      model.files.length > 0 &&
      Button(h, {
        props: { type: "button", disabled: invalid },
        onPress: Message.Upload(),
      }).children(copy.upload);
    const field = Field(h, {
      props: { disabled: p.disabled },
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field, {
            class: buttonTrigger && !p.assets ? "sr-only" : undefined,
          }).children(p.label),
          ids.length > 0 &&
            h.div
              .class(
                p.multiple
                  ? "flex min-w-0 gap-2 overflow-x-auto p-1 scroll-p-1"
                  : "min-w-0",
              )
              .children(
                ids.map((id) => {
                  const item = selected.get(id);
                  const imageSrc = item && assetImage(item).imageSrc;
                  return h.div
                    .key(id)
                    .class(
                      p.multiple
                        ? "flex min-w-40 max-w-full shrink-0 items-center gap-2 rounded-lg border p-2"
                        : "flex min-w-0 items-center gap-2 rounded-lg border p-2",
                    )
                    .children(
                      h.span
                        .class(
                          "bg-muted grid size-9 shrink-0 place-items-center overflow-hidden rounded-md",
                        )
                        .children(
                          imageSrc
                            ? h.img.class("size-full object-cover").attrs({
                                src: imageSrc,
                                alt: "",
                              })
                            : FileTypeIcon(h, item?.mimeType ?? ""),
                        ),
                      h.div
                        .class("min-w-0 flex-1")
                        .children(
                          h.p
                            .class("truncate text-sm font-medium")
                            .children(item?.name ?? labels.selected),
                          item?.mimeType &&
                            h.p
                              .class("text-muted-foreground truncate text-xs")
                              .children(item.mimeType),
                        ),
                      Button(h, {
                        variant: "ghost",
                        size: "icon-sm",
                        props: { type: "button", disabled: p.disabled },
                        onPress: Message.Changed({
                          ids: ids.filter((value) => value !== id),
                        }),
                      })
                        .attr(
                          "aria-label",
                          item
                            ? `${labels.remove}: ${item.name}`
                            : labels.remove,
                        )
                        .children(X(h, { size: 16 })),
                    );
                }),
              ),
          inline && upload && (!p.disabled || model.jobs.length > 0)
            ? (showPicker || model.jobs.length > 0) &&
                h.div
                  .class("grid min-w-0 gap-2")
                  .children(
                    uploadBody(),
                    confirm &&
                      h.div.class("flex justify-end").children(confirm),
                  )
            : showPicker &&
                (upload && !p.disabled && !buttonTrigger
                  ? choose(false)
                  : picker),
          showPicker && !p.disabled && !upload && h.slots.uploadAction,
          !inline &&
            (upload || model.open) &&
            Dialog(h, {
              props: { open: model.open },
              onEmit: (event) =>
                event._tag === "RequestedClose"
                  ? Message.Dismiss()
                  : event._tag === "RequestedOpen"
                    ? Message.Open()
                    : event._tag === "Settled" && !event.open
                      ? Message.Closed()
                      : undefined,
              view: (dialog) =>
                h.div.children(
                  showPicker &&
                    buttonTrigger &&
                    dialog
                      .trigger(
                        h.button.class(buttonVariants()).attr("type", "button"),
                      )
                      .children(Upload(h), copy.upload),
                  dialog.portal(h.div.class("relative z-50"))?.children(
                    DialogBackdrop(h, dialog),
                    DialogViewport(h, dialog, {
                      class: "grid-cols-1 grid-rows-1",
                    }).children(
                      DialogPopup(h, dialog, {
                        class:
                          "min-w-0 overflow-x-hidden overflow-y-auto [overflow-wrap:anywhere]",
                      }).children(
                        DialogHeader(h).children(
                          DialogTitle(h, dialog).children(
                            p.assets
                              ? copy.dialogTitle
                              : copy.libraryDialogTitle,
                          ),
                          DialogDescription(h, dialog).children(
                            p.assets
                              ? copy.dialogDescription
                              : copy.libraryDialogDescription,
                          ),
                        ),
                        uploadBody(),
                        p.dialogCloseIcon &&
                          DialogCloseIcon(h, dialog, { label: copy.close }),
                        (!p.dialogCloseIcon || confirm) &&
                          h.div
                            .class("flex flex-wrap justify-end gap-2")
                            .children(
                              !p.dialogCloseIcon &&
                                dialog
                                  .close(
                                    h.button
                                      .class(
                                        buttonVariants({ variant: "outline" }),
                                      )
                                      .attr("type", "button"),
                                  )
                                  .children(
                                    canCloseAssetUpload(model.jobs)
                                      ? copy.close
                                      : copy.cancel,
                                  ),
                              confirm,
                            ),
                      ),
                    ),
                  ),
                ),
            }),
        ),
    });
    if (!p.dropZone) return field;
    return h.div.class("grid min-w-0 gap-4").children(
      !p.disabled && field,
      upload && !p.disabled
        ? FileDrop(h, {
            props: { multiple: p.multiple, disabled: model.open },
            onEmit: {
              Picked: ({ files }) =>
                !model.open
                  ? Message.Stage({
                      files: files.map((file) => Redacted.make(file)),
                    })
                  : undefined,
              Rejected: () => undefined,
            },
            view: (drop) =>
              drop
                .root(h.div.class(assetDropZoneClass))
                .children(
                  h.p
                    .class("text-muted-foreground text-sm")
                    .children(filePickerMessages(locale).dropFiles),
                  h.slots.dropContent,
                ),
          })
        : h.slots.dropContent,
    );
  },
});

const connectedUpload = (props: AssetInputSharedProps) =>
  Layer.unwrap(
    Effect.context<AssetLibraryActions | Query.Cache>().pipe(
      Effect.map((context) =>
        assetUploadLayer(
          libraryUpload(
            Effect.runPromiseWith(context),
            props.locale ?? "en",
            props.replaceId,
          ),
        ),
      ),
    ),
  );
const ConnectedAssetInput = AssetInputView.pipe(
  Component.provide(connectedUpload),
);

export const AssetInput = Html.component({
  ...assetInputPickerOptions,
  name: "AssetInputConnection",
  props,
  message: AssetInputEvents,
  events: AssetInputEvents,
  slots: ["uploadAction", "dropContent"],
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...assetInputPickerBehaviours,
  update: ($, event) => $.emit(event),
  view: (h) => {
    const { access, uploader, replaceId, value } = h.props;
    const result = h.queries.library;
    const assets =
      h.props.assets ??
      (value !== undefined && access?.permissions.includes("list")
        ? AsyncResult.isSuccess(result)
          ? result.value.items
          : []
        : undefined);
    const connected =
      !uploader &&
      access?.permissions.includes(replaceId ? "update" : "create");
    const Input = connected ? ConnectedAssetInput : AssetInputView;
    const locale = h.props.locale ?? h.reads.localeConfig?.locale ?? "en";
    return Input(h, {
      key: JSON.stringify([access?.scopeKey, connected, replaceId, locale]),
      props: {
        ...h.props,
        ...(assets === undefined ? {} : { assets }),
        locale,
        ...(connected
          ? {
              uploader: {
                scanBeforeProcessing: true,
                supportedTypesOnly: true,
              },
            }
          : {}),
      },
      slots: {
        uploadAction: h.slots.uploadAction,
        ...(h.props.dropZone ? { dropContent: h.slots.dropContent } : {}),
      },
      onEmit: (event) => event,
    });
  },
});
