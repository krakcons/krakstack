"use client";

import { Redacted } from "effect";
import { Component, View } from "effect/ui";
import { useId, useLayoutEffect, useState, type ReactNode } from "react";
import { FileInput, FileTypeIcon } from "@/components/file-input/react";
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
} from "@/components/ui/dialog";
import { useModel } from "@/lib/effect-ui-adapter/use-model";
import {
  AssetInputMessage as Message,
  assetInputOptions,
  assetInputBehaviours,
  assetUploadLayer,
  assetUploadMessages,
  assetUploadState,
  canCloseAssetUpload,
  type AssetUploadOptions,
} from "./index";

export type { AssetPublication, AssetUploadOptions } from "./index";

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
        publish: ({ context, publish }, signal) => publish(context, signal),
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
  accept,
  multiple,
  upload,
  publish,
  onPublished,
  processingLabel,
  messages,
  locale,
  title,
  actions,
  selectsAsset,
  showPicker,
}: AssetUploadOptions<Context> & {
  locale: string;
  title: string;
  actions?: ReactNode;
  selectsAsset: boolean;
  showPicker: boolean;
  multiple?: boolean;
}) => {
  const id = useId();
  const [binding] = useState(() => bindTransport({ upload, publish }));
  useLayoutEffect(() => {
    binding.update({ upload, publish });
  }, [binding, upload, publish]);
  const {
    model: { files, jobs, open },
    send,
  } = useModel(
    binding.component,
    {
      label: title,
      multiple,
      uploader: { accept, messages, processingLabel },
    },
    {
      onEmit: (event) => {
        if (event._tag === "Published")
          onPublished?.(event.assetId, Redacted.value(event.file));
      },
    },
  );
  const labels = assetUploadMessages(locale, messages);
  const stage = (files: readonly File[]) =>
    send(Message.Stage({ files: files.map((file) => Redacted.make(file)) }));
  const setFiles = (files: readonly File[]) =>
    send(Message.SetFiles({ files: files.map((file) => Redacted.make(file)) }));
  const staged = files.map(Redacted.value);

  return (
    <>
      {showPicker && (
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
          if (!open) send(Message.Dismiss());
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-h-[85dvh] min-w-0 grid-cols-1 overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle>
              {selectsAsset ? labels.dialogTitle : labels.libraryDialogTitle}
            </DialogTitle>
            <DialogDescription>
              {selectsAsset
                ? labels.dialogDescription
                : labels.libraryDialogDescription}
            </DialogDescription>
          </DialogHeader>
          {jobs.length ? (
            <div className="grid w-full min-w-0 grid-cols-1 gap-2 overflow-y-auto">
              {jobs.map((job) => {
                const file = Redacted.value(job.file);
                const remove = () => send(Message.RemoveJob({ id: job.id }));
                return (
                  <UploadAttachment
                    key={job.id}
                    className="w-full min-w-0 flex-nowrap"
                    name={file.name}
                    fileIcon={<FileTypeIcon mimeType={file.type} />}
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
                    onRemove={job.phase === "done" ? undefined : remove}
                  />
                );
              })}
            </div>
          ) : (
            <FileInput
              id={`${id}-staged`}
              name=""
              title={title}
              multiple={multiple}
              file={multiple ? undefined : staged[0]}
              files={multiple ? staged : undefined}
              accept={accept}
              showAcceptHint={false}
              canClear
              onChange={(file) => setFiles([file])}
              onFilesChange={setFiles}
              onClear={() => setFiles([])}
              locale={locale}
            />
          )}
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              {canCloseAssetUpload(jobs) ? labels.close : labels.cancel}
            </DialogClose>
            {!jobs.length && staged.length > 0 && (
              <Button type="button" onClick={() => send(Message.Upload())}>
                {labels.upload}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
