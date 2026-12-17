"use client";

import { Redacted } from "effect";
import { Component, View } from "effect/ui";
import { Upload, X } from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { FileInput, FileThumbnail } from "@/components/file-input/react";
import { filePickerMessages } from "@/components/file-input/index";
import { UploadAttachment } from "@/components/upload-attachment/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { React } from "@/lib/effect-ui-adapter/react";
import {
  AssetInputMessage as Message,
  assetInputOptions,
  assetInputBehaviours,
  assetUploadLayer,
  assetUploadMessages,
  assetUploadState,
  assetUploadAccept,
  canCloseAssetUpload,
  hasInvalidAssetFiles,
  type AssetUploadOptions,
} from "./index";
import type { AssetInputSharedProps } from "./schema";
import { assetDropZoneClass } from "./classes";

export type { AssetPublication, AssetUploadOptions } from "./index";

export const AssetDialogCloseIcon = ({ label }: { label: string }) => (
  <DialogClose
    aria-label={label}
    render={
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="absolute top-4 right-4"
      />
    }
  >
    <X aria-hidden="true" />
  </DialogClose>
);

const model = Component.define(assetInputOptions).make({
  ...assetInputBehaviours,
  view: () => View.text(""),
});

const bindTransport = <Context,>(
  transport: Pick<AssetUploadOptions<Context>, "upload" | "publish">,
) => {
  let current = transport;
  const component = model.pipe(
    Component.provide(
      assetUploadLayer({
        upload: (file, options) => {
          const { upload, publish } = current;
          return upload(file, options).then((context) => ({
            context,
            publish,
          }));
        },
        publish: ({ context, publish }, signal, onProcessing, onMalwareCheck) =>
          publish(context, signal, onProcessing, onMalwareCheck),
      }),
    ),
  );
  return {
    component,
    update: (transport: typeof current) => {
      current = transport;
    },
  };
};

export const UploadSession = <Context,>({
  accept: acceptOverride,
  allowedTypes,
  kind,
  multiple,
  upload,
  publish,
  onPublished,
  processingLabel,
  scanBeforeProcessing,
  supportedTypesOnly,
  messages,
  locale,
  title,
  actions,
  dropContent,
  selectsAsset,
  showPicker,
  uploadTrigger,
  uploadMode,
  dialogCloseIcon,
  onReplacementClose,
}: AssetUploadOptions<Context> & {
  locale: string;
  allowedTypes?: AssetInputSharedProps["accept"];
  title: string;
  actions?: ReactNode;
  dropContent?: ReactNode;
  selectsAsset: boolean;
  showPicker: boolean;
  multiple?: boolean;
  kind?: import("./schema").AssetKind;
  uploadTrigger?: AssetInputSharedProps["uploadTrigger"];
  uploadMode?: AssetInputSharedProps["uploadMode"];
  dialogCloseIcon?: AssetInputSharedProps["dialogCloseIcon"];
  onReplacementClose?: () => void;
}) => {
  const accept =
    allowedTypes ??
    acceptOverride ??
    assetUploadAccept(kind, supportedTypesOnly);
  const id = useId();
  const [dragOver, setDragOver] = useState(false);
  const [binding] = useState(() => bindTransport({ upload, publish }));
  useLayoutEffect(() => {
    binding.update({ upload, publish });
  }, [binding, upload, publish]);
  const {
    model: { files, jobs, open },
    send,
  } = React.useView(
    binding.component,
    {
      label: title,
      accept: allowedTypes,
      multiple,
      uploadMode,
      ...(kind === undefined ? {} : { kind }),
      uploader: {
        accept,
        messages,
        processingLabel,
        scanBeforeProcessing,
        supportedTypesOnly,
      },
    },
    {
      onEmit: (event) => {
        if (event._tag === "Published")
          onPublished?.(event.assetId, Redacted.value(event.file));
      },
    },
  );
  const isReplacement = onReplacementClose !== undefined;
  useEffect(() => {
    if (isReplacement) send(Message.Open());
  }, [isReplacement, send]);
  const labels = assetUploadMessages(locale, messages);
  const stage = (files: readonly File[]) =>
    send(Message.Stage({ files: files.map((file) => Redacted.make(file)) }));
  const setFiles = (files: readonly File[]) =>
    send(Message.SetFiles({ files: files.map((file) => Redacted.make(file)) }));
  const staged = files.map(Redacted.value);
  const invalid = hasInvalidAssetFiles(
    files,
    kind,
    supportedTypesOnly,
    allowedTypes,
  );
  const inline = uploadMode === "inline";
  const uploadBody = (
    <>
      {jobs.length ? (
        <div className="grid min-w-0 grid-cols-1 gap-2">
          {jobs.map((job) => {
            const file = Redacted.value(job.file);
            const remove = () => send(Message.RemoveJob({ id: job.id }));
            return (
              <UploadAttachment
                key={job.id}
                className="w-full min-w-0 flex-nowrap focus-within:ring-0"
                name={file.name}
                fileIcon={<FileThumbnail file={file} />}
                state={assetUploadState(job, labels)}
                locale={locale}
                messages={
                  processingLabel
                    ? { [locale]: { processing: processingLabel } }
                    : undefined
                }
                onCancel={remove}
                onRetry={
                  job.phase === "error"
                    ? () => send(Message.Retry({ id: job.id }))
                    : undefined
                }
                onRemove={inline || job.phase !== "done" ? remove : undefined}
              />
            );
          })}
        </div>
      ) : (
        <FileInput
          id={`${id}-staged`}
          showImageThumbnails
          name=""
          title={title}
          multiple={multiple}
          classes={inline ? undefined : { files: "mask-none scrollbar-thin" }}
          file={multiple ? undefined : staged[0]}
          files={multiple ? staged : undefined}
          accept={accept}
          actions={inline ? actions : undefined}
          showAcceptHint={false}
          canClear
          onChange={(file) => setFiles([file])}
          onFilesChange={setFiles}
          onClear={() => setFiles([])}
          locale={locale}
        />
      )}
      {invalid && (
        <p role="alert" className="text-destructive text-sm">
          {allowedTypes || supportedTypesOnly
            ? labels.unsupportedType
            : labels.kindError}
        </p>
      )}
    </>
  );
  const confirm = !jobs.length && staged.length > 0 && (
    <Button
      type="button"
      disabled={invalid}
      onClick={() => send(Message.Upload())}
    >
      {labels.upload}
    </Button>
  );
  if (inline)
    return (
      (showPicker || jobs.length > 0) && (
        <div className="grid min-w-0 gap-2">
          {uploadBody}
          {confirm && <div className="flex justify-end">{confirm}</div>}
        </div>
      )
    );

  return (
    <>
      {showPicker && !uploadTrigger && (
        <FileInput
          id={id}
          name=""
          title={title}
          accept={accept}
          actions={actions}
          showAcceptHint={false}
          multiple={multiple}
          onChange={(file) => stage([file])}
          onFilesChange={stage}
          onClear={() => setFiles([])}
          locale={locale}
        />
      )}
      <Dialog
        open={open}
        onOpenChange={(open) => {
          send(open ? Message.Open() : Message.Dismiss());
        }}
        onOpenChangeComplete={(open) => {
          if (!open) {
            send(Message.Closed());
            onReplacementClose?.();
          }
        }}
      >
        {showPicker && uploadTrigger === "button" && (
          <div className="flex flex-wrap items-center gap-2">
            <DialogTrigger render={<Button type="button" />}>
              <Upload aria-hidden="true" />
              {labels.upload}
            </DialogTrigger>
            {actions}
          </div>
        )}
        <DialogContent
          showCloseButton={false}
          className="max-h-[85dvh] min-w-0 grid-cols-1 overflow-x-hidden overflow-y-auto [overflow-wrap:anywhere]"
        >
          <DialogHeader>
            <DialogTitle className={dialogCloseIcon ? "pr-8" : undefined}>
              {isReplacement
                ? title
                : selectsAsset
                  ? labels.dialogTitle
                  : labels.libraryDialogTitle}
            </DialogTitle>
            <DialogDescription>
              {selectsAsset
                ? labels.dialogDescription
                : labels.libraryDialogDescription}
            </DialogDescription>
          </DialogHeader>
          {uploadBody}
          {(!dialogCloseIcon || confirm) && (
            <DialogFooter>
              {!dialogCloseIcon && (
                <DialogClose
                  render={<Button type="button" variant="outline" />}
                >
                  {canCloseAssetUpload(jobs) ? labels.close : labels.cancel}
                </DialogClose>
              )}
              {confirm}
            </DialogFooter>
          )}
          {dialogCloseIcon && <AssetDialogCloseIcon label={labels.close} />}
        </DialogContent>
      </Dialog>
      {dropContent && (
        <div
          className={assetDropZoneClass}
          data-drag-over={dragOver ? "" : undefined}
          onDragOver={(event) => {
            if (
              open ||
              !(event.target instanceof Node) ||
              !event.currentTarget.contains(event.target) ||
              !event.dataTransfer.types.includes("Files")
            )
              return;
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
            setDragOver(true);
          }}
          onDragLeave={(event) => {
            if (
              !(event.relatedTarget instanceof Node) ||
              !event.currentTarget.contains(event.relatedTarget)
            )
              setDragOver(false);
          }}
          onDrop={(event) => {
            setDragOver(false);
            const files = Array.from(event.dataTransfer.files);
            if (
              !files.length ||
              !(event.target instanceof Node) ||
              !event.currentTarget.contains(event.target)
            )
              return;
            event.preventDefault();
            if (!open) stage(files);
          }}
        >
          <p className="text-muted-foreground text-sm">
            {filePickerMessages(locale).dropFiles}
          </p>
          {dropContent}
        </div>
      )}
    </>
  );
};
