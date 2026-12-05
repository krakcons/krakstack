import { Redacted } from "effect";
import { Html } from "effect/ui/html";
import { Dialog, Field } from "effect/ui/kit";
import { Button, buttonVariants } from "@/components/effectcn/button";
import {
  DialogBackdrop,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { FieldLabel, FieldRoot } from "@/components/effectcn/field";
import {
  FileInput,
  FileTypeIcon,
  fileTypeIconRenderer,
} from "@/components/file-input/html";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { UploadAttachment } from "@/components/upload-attachment/html";
import { VirtualizedCombobox } from "@/components/virtualized-combobox/html";
import { FolderOpen, X } from "@/lib/lucide-effect";
import { assetImage } from "../../services/assets/url";
import {
  AssetInputMessage as Message,
  assetInputBehaviours,
  assetInputMessages,
  assetInputOptions,
  assetSelection,
  assetUploadMessages,
  assetUploadState,
  canCloseAssetUpload,
  matchesAssetKind,
} from "./index";

export {
  AssetInputEvents,
  RunAssetUpload,
  AssetUploadResult,
  assetUploadLayer,
} from "./index";
export type { AssetPublication, AssetUploadOptions } from "./index";
export type {
  AssetInputSharedProps as AssetInputProps,
  AssetInputItem,
  AssetKind,
} from "./schema";
export { AssetInputItemSchema } from "./schema";

export const AssetInput = Html.component({
  ...assetInputOptions,
  slots: ["uploadAction"],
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
          accept: upload?.accept,
          showAcceptHint: false,
          file:
            staged && !p.multiple && model.files[0]
              ? Redacted.value(model.files[0])
              : undefined,
          files:
            staged && p.multiple ? model.files.map(Redacted.value) : undefined,
        },
        slots: { actions: staged ? undefined : picker },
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
    return Field(h, {
      props: { disabled: p.disabled },
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children(p.label),
          ids.length > 0 &&
            h.div
              .class(
                p.multiple ? "flex min-w-0 gap-2 overflow-x-auto" : "min-w-0",
              )
              .children(
                ids.map((id) => {
                  const item = selected.get(id);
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
                          "bg-muted grid size-9 shrink-0 place-items-center rounded-md",
                        )
                        .children(FileTypeIcon(h, item?.mimeType ?? "")),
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
          showPicker && (upload && !p.disabled ? choose(false) : picker),
          showPicker && !p.disabled && !upload && h.slots.uploadAction,
          (upload || model.open) &&
            Dialog(h, {
              props: { open: model.open },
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
                        model.jobs.length > 0
                          ? h.div
                              .class("grid min-w-0 grid-cols-1 gap-2")
                              .children(
                                model.jobs.map((job) => {
                                  const file = Redacted.value(job.file);
                                  return UploadAttachment(h, {
                                    key: String(job.id),
                                    props: {
                                      name: file.name,
                                      state: assetUploadState(job, copy),
                                      locale,
                                      canCancel: true,
                                      canRetry: Boolean(
                                        upload &&
                                        !p.disabled &&
                                        job.phase === "error",
                                      ),
                                      canRemove: job.phase !== "done",
                                      messages: upload?.processingLabel
                                        ? {
                                            [locale]: {
                                              processing:
                                                upload.processingLabel,
                                            },
                                          }
                                        : undefined,
                                    },
                                    slots: {
                                      fileIcon: FileTypeIcon(h, file.type),
                                    },
                                    onEmit: (event) =>
                                      event._tag === "Retry"
                                        ? Message.Retry({ id: job.id })
                                        : Message.RemoveJob({ id: job.id }),
                                  });
                                }),
                              )
                          : upload && !p.disabled && choose(true),
                        h.div.class("flex justify-end gap-2").children(
                          dialog
                            .close(
                              h.button
                                .class(buttonVariants({ variant: "outline" }))
                                .attr("type", "button"),
                            )
                            .children(
                              canCloseAssetUpload(model.jobs)
                                ? copy.close
                                : copy.cancel,
                            ),
                          upload &&
                            !p.disabled &&
                            !model.jobs.length &&
                            model.files.length > 0 &&
                            Button(h, {
                              props: { type: "button" },
                              onPress: Message.Upload(),
                            }).children(copy.upload),
                        ),
                      ),
                    ),
                  ),
                ),
            }),
        ),
    });
  },
});
