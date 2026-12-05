"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { FileInput, FileTypeIcon } from "@/components/file-input/react";
import {
  UploadAttachment,
  type UploadAttachmentState,
} from "@/components/upload-attachment/react";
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

const UploadDialogContent = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) => (
  <DialogContent
    showCloseButton={false}
    className="max-h-[85dvh] min-w-0 grid-cols-1 overflow-y-auto"
  >
    <DialogHeader>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription>{description}</DialogDescription>
    </DialogHeader>
    {children}
  </DialogContent>
);

const UploadDialogFooter = ({
  closeLabel,
  children,
}: {
  closeLabel: string;
  children: ReactNode;
}) => (
  <DialogFooter>
    <DialogClose render={<Button type="button" variant="outline" />}>
      {closeLabel}
    </DialogClose>
    {children}
  </DialogFooter>
);

const defaultMessages = {
  en: {
    upload: "Upload",
    dialogTitle: "Upload asset",
    dialogDescription:
      "This uploads and selects the file. Save the form separately to keep your changes.",
    libraryDialogTitle: "Upload files",
    libraryDialogDescription:
      "Review your files before uploading them to the library.",
    cancel: "Cancel",
    close: "Close",
    uploadError: "Could not upload the file.",
    publishError: "Could not confirm publication.",
  },
  fr: {
    upload: "Téléverser",
    dialogTitle: "Téléverser un fichier",
    dialogDescription:
      "Le fichier sera téléversé et sélectionné. Enregistrez ensuite le formulaire pour conserver vos modifications.",
    libraryDialogTitle: "Téléverser des fichiers",
    libraryDialogDescription:
      "Vérifiez vos fichiers avant de les téléverser dans la bibliothèque.",
    cancel: "Annuler",
    close: "Fermer",
    uploadError: "Impossible de téléverser le fichier.",
    publishError: "Impossible de confirmer la publication.",
  },
};

type Messages = typeof defaultMessages.en;
export type AssetPublication =
  | { status: "published"; assetId: string }
  | { status: "rejected"; message: string };

export interface AssetUploadOptions<Context> {
  accept?: string;
  messages?: Record<string, Partial<Messages>>;
  processingLabel?: string;
  upload: (
    file: File,
    options: {
      signal: AbortSignal;
      onProgress: (percent: number) => void;
    },
  ) => Promise<Context>;
  publish: (context: Context, signal: AbortSignal) => Promise<AssetPublication>;
  onPublished?: (assetId: string, file: File) => void;
}

type Publish = (signal: AbortSignal) => Promise<AssetPublication>;
type Job = {
  id: number;
  file: File;
  state: UploadAttachmentState;
  retry?: { publish?: Publish };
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
  const [open, setOpen] = useState(false);
  const [files, setFiles] = useState<readonly File[]>([]);
  const [jobs, setJobs] = useState<readonly Job[]>([]);
  const controllers = useRef(new Map<number, AbortController>());
  const nextId = useRef(0);
  const language = locale.split("-")[0] ?? locale;
  const labels = {
    ...(language === "fr" ? defaultMessages.fr : defaultMessages.en),
    ...messages?.[language],
    ...messages?.[locale],
  };

  useEffect(() => {
    const active = controllers.current;
    return () => {
      for (const controller of active.values()) controller.abort();
      active.clear();
    };
  }, []);

  const update = (id: number, state: Job["state"], retry?: Job["retry"]) =>
    setJobs((current) =>
      current.map((job) => (job.id === id ? { ...job, state, retry } : job)),
    );

  const run = async ({ id, file, retry }: Job) => {
    if (controllers.current.has(id)) return;
    const controller = new AbortController();
    const { signal } = controller;
    controllers.current.set(id, controller);
    let finalize = retry?.publish;
    let publication: AssetPublication;
    try {
      if (!finalize) {
        update(id, { status: "uploading" });
        const context = await upload(file, {
          signal,
          onProgress: (progress) => {
            if (
              controllers.current.get(id) === controller &&
              !signal.aborted &&
              !finalize
            )
              update(id, { status: "uploading", progress });
          },
        });
        if (signal.aborted) return;
        finalize = (signal) => publish(context, signal);
      }
      update(id, { status: "processing" });
      publication = await finalize(signal);
    } catch {
      if (!signal.aborted) {
        update(
          id,
          {
            status: "error",
            message: finalize ? labels.publishError : labels.uploadError,
          },
          { publish: finalize },
        );
      }
      return;
    } finally {
      if (controllers.current.get(id) === controller)
        controllers.current.delete(id);
    }

    if (signal.aborted) return;
    if (publication.status === "rejected") {
      update(id, { status: "error", message: publication.message });
    } else {
      update(id, { status: "done" });
      onPublished?.(publication.assetId, file);
    }
  };

  const start = () => {
    const batch = files.map((file): Job => ({
      id: nextId.current++,
      file,
      state: { status: "uploading" },
    }));
    setFiles([]);
    setJobs(batch);
    for (const job of batch) void run(job);
  };

  const remove = (id: number) => {
    controllers.current.get(id)?.abort();
    controllers.current.delete(id);
    setJobs((current) => current.filter((job) => job.id !== id));
  };

  const dismiss = () => {
    for (const controller of controllers.current.values()) controller.abort();
    controllers.current.clear();
    setFiles([]);
    setJobs([]);
    setOpen(false);
  };

  const stage = (files: readonly File[]) => {
    if (files.length === 0) return;
    setFiles(files);
    setOpen(true);
  };

  const picker = (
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
  );
  const progress = (
    <div className="grid w-full min-w-0 grid-cols-1 gap-2 overflow-y-auto">
      {jobs.map((job) => (
        <UploadAttachment
          key={job.id}
          className="w-full min-w-0 flex-nowrap"
          name={job.file.name}
          fileIcon={<FileTypeIcon mimeType={job.file.type} />}
          state={job.state}
          locale={locale}
          messages={
            processingLabel
              ? { [locale]: { processing: processingLabel } }
              : undefined
          }
          onCancel={() => remove(job.id)}
          onRetry={job.retry ? () => void run(job) : undefined}
          onRemove={
            job.state.status === "done" ? undefined : () => remove(job.id)
          }
        />
      ))}
    </div>
  );
  const confirm = jobs.length === 0 && files.length > 0 && (
    <Button type="button" onClick={start}>
      {labels.upload}
    </Button>
  );

  return (
    <>
      {showPicker && picker}
      <Dialog
        open={open}
        onOpenChange={(open) => {
          if (!open) dismiss();
        }}
      >
        <UploadDialogContent
          title={selectsAsset ? labels.dialogTitle : labels.libraryDialogTitle}
          description={
            selectsAsset
              ? labels.dialogDescription
              : labels.libraryDialogDescription
          }
        >
          {jobs.length > 0 ? (
            progress
          ) : (
            <FileInput
              id={`${id}-staged`}
              name=""
              title={title}
              multiple={multiple}
              file={multiple ? undefined : files[0]}
              files={multiple ? files : undefined}
              accept={accept}
              showAcceptHint={false}
              canClear
              onChange={(file) => setFiles([file])}
              onFilesChange={setFiles}
              onClear={() => setFiles([])}
              locale={locale}
            />
          )}
          <UploadDialogFooter
            closeLabel={
              jobs.some((job) => job.state.status === "done") &&
              jobs.every(
                (job) =>
                  job.state.status !== "uploading" &&
                  job.state.status !== "processing",
              )
                ? labels.close
                : labels.cancel
            }
          >
            {confirm}
          </UploadDialogFooter>
        </UploadDialogContent>
      </Dialog>
    </>
  );
};
