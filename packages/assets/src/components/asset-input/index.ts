import { Effect, Queue, Redacted, Schema, Stream } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import {
  AssetLibraryActions,
  assetLibraryQuery,
  AssetUploadTransportMessages,
  type AssetLibraryRuntime,
  type AssetStagedUpload,
} from "../../services/assets/library";
import {
  assetFileMimeType,
  assetUploadAcceptTypes,
  isAssetUploadAllowed,
  matchesAssetUploadAccept,
} from "../../services/assets/schema";
import {
  AssetInputPickerPropsSchema,
  AssetInputPropsSchema,
  AssetPublicationPhase,
  AssetUploadJobSchema,
  type AssetInputPickerProps,
  type AssetInputSharedProps,
  type AssetKind,
  type AssetUploadProps,
} from "./schema";

export const assetInputPickerOptions = {
  name: "AssetInputPicker",
  props: AssetInputPickerPropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  restore: false,
  queries: {
    library: assetLibraryQuery((props: AssetInputPickerProps) =>
      props.assets === undefined && props.value !== undefined
        ? props.access
        : undefined,
    ),
  },
} as const;

export const assetInputPickerBehaviours = {
  init: () => null,
  update: () => null,
};

const inputCopy = {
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
const uploadCopy = {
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
    kindError: "Choose a file of the required type.",
    unsupportedType: "Choose a supported file type.",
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
    kindError: "Choisissez un fichier du type requis.",
    unsupportedType: "Choisissez un type de fichier pris en charge.",
    publishError: "Impossible de confirmer la publication.",
  },
};
const language = (locale: string) => locale.split("-")[0] ?? locale;
export const assetInputMessages = (
  locale: string,
  messages?: AssetInputSharedProps["messages"],
) => ({
  ...(language(locale) === "fr" ? inputCopy.fr : inputCopy.en),
  ...messages?.[language(locale)],
  ...messages?.[locale],
});
export const assetUploadMessages = (
  locale: string,
  messages?: AssetUploadProps["messages"],
) => ({
  ...(language(locale) === "fr" ? uploadCopy.fr : uploadCopy.en),
  ...messages?.[language(locale)],
  ...messages?.[locale],
});
export const matchesAssetKind = (mimeType: string, kind?: AssetKind) => {
  const type = mimeType.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  const category = type.startsWith("image/")
    ? "image"
    : type.startsWith("video/")
      ? "video"
      : type === "text/vtt"
        ? "caption"
        : "document";
  return kind === undefined || category === kind;
};
export const assetUploadAccept = (
  kind?: AssetKind,
  supportedTypesOnly = false,
) =>
  supportedTypesOnly
    ? assetUploadAcceptTypes((mimeType) => matchesAssetKind(mimeType, kind))
    : kind === "image"
      ? "image/*"
      : kind === "video"
        ? "video/*"
        : kind === "caption"
          ? ".vtt,text/vtt"
          : undefined;

export const hasInvalidAssetFiles = (
  files: readonly Redacted.Redacted<File>[],
  kind?: AssetKind,
  supportedTypesOnly = false,
  accept?: string,
) =>
  files.some((staged) => {
    const file = Redacted.value(staged);
    const metadata = { name: file.name, mimeType: assetFileMimeType(file) };
    if (supportedTypesOnly) {
      return (
        !isAssetUploadAllowed(metadata, accept) ||
        !matchesAssetKind(metadata.mimeType, kind)
      );
    }
    const mimeType = file.name.toLowerCase().endsWith(".vtt")
      ? "text/vtt"
      : file.type;
    return (
      !matchesAssetUploadAccept(accept, metadata) ||
      !matchesAssetKind(mimeType, kind)
    );
  });
export const assetSelection = (value: AssetInputSharedProps["value"]) =>
  Schema.is(Schema.String)(value) ? (value ? [value] : []) : (value ?? []);

export type AssetPublication =
  | { status: "published"; assetId: string }
  | { status: "rejected"; message: string };

export interface AssetUploadOptions<Context> extends AssetUploadProps {
  upload: (
    file: File,
    options: { signal: AbortSignal; onProgress: (percent: number) => void },
  ) => Promise<Context>;
  /** When scanning is enabled, call onProcessing only after the scan passes and further work is pending. */
  publish: (
    context: Context,
    signal: AbortSignal,
    onProcessing: () => void,
    onMalwareCheck: () => void,
  ) => Promise<AssetPublication>;
  onPublished?: (assetId: string, file: File) => void;
}

const redactedFile = Schema.Redacted(Schema.File);
const files = Schema.Array(redactedFile);
const result = {
  Progress: { id: Schema.Int, progress: Schema.Finite },
  Finalizing: { id: Schema.Int, phase: AssetPublicationPhase },
  Completed: { id: Schema.Int, assetId: Schema.String },
  Failed: { id: Schema.Int, retryPublication: Schema.Boolean },
  Rejected: { id: Schema.Int, error: Schema.String },
};
export const AssetUploadResult = UiSchema.TaggedEnum(result).annotate({
  identifier: "AssetUploadResult",
});
export class RunAssetUpload extends Command.Service<RunAssetUpload>()(
  "asset-input/RunAssetUpload",
  {
    args: {
      id: Schema.Int,
      file: redactedFile,
      retryPublication: Schema.Boolean,
      publicationPhase: AssetPublicationPhase,
    },
    success: AssetUploadResult,
    stream: true,
    group: ["id"],
    mode: "switch",
  },
) {}

/** Adapts app-owned browser transfers and publication to the shared UI command. */
export const assetUploadLayer = <Context>(
  transport: Pick<AssetUploadOptions<Context>, "upload" | "publish">,
) => {
  // Each job owns its redacted wrapper, even if inputs share the same File.
  const staged = new WeakMap<Redacted.Redacted<File>, { context: Context }>();
  return RunAssetUpload.toLayer(
    ({ id, file, retryPublication, publicationPhase }) =>
      Stream.callback<typeof AssetUploadResult.Type>((queue) =>
        Effect.tryPromise(async (signal) => {
          const source = Redacted.value(file);
          let transferred = retryPublication;
          try {
            let prepared = retryPublication ? staged.get(file) : undefined;
            if (!prepared) {
              transferred = false;
              const context = await transport.upload(source, {
                signal,
                onProgress: (progress) => {
                  if (
                    !signal.aborted &&
                    !transferred &&
                    Number.isFinite(progress)
                  )
                    Queue.offerUnsafe(
                      queue,
                      AssetUploadResult.Progress({ id, progress }),
                    );
                },
              });
              if (signal.aborted) return;
              prepared = { context };
              staged.set(file, prepared);
            }
            transferred = true;
            Queue.offerUnsafe(
              queue,
              AssetUploadResult.Finalizing({ id, phase: publicationPhase }),
            );
            let phase = publicationPhase;
            const publication = await transport.publish(
              prepared.context,
              signal,
              () => {
                if (!signal.aborted && phase !== "processing") {
                  phase = "processing";
                  Queue.offerUnsafe(
                    queue,
                    AssetUploadResult.Finalizing({ id, phase: "processing" }),
                  );
                }
              },
              () => {
                if (!signal.aborted && phase === "scanning") {
                  phase = "scanning-malware";
                  Queue.offerUnsafe(
                    queue,
                    AssetUploadResult.Finalizing({ id, phase }),
                  );
                }
              },
            );
            if (signal.aborted) return;
            staged.delete(file);
            Queue.offerUnsafe(
              queue,
              publication.status === "published"
                ? AssetUploadResult.Completed({
                    id,
                    assetId: publication.assetId,
                  })
                : AssetUploadResult.Rejected({
                    id,
                    error: publication.message,
                  }),
            );
          } catch {
            if (!signal.aborted)
              Queue.offerUnsafe(
                queue,
                AssetUploadResult.Failed({ id, retryPublication: transferred }),
              );
          } finally {
            Queue.endUnsafe(queue);
          }
        }).pipe(Effect.ignore),
      ),
  );
};

export const libraryUpload = (
  run: AssetLibraryRuntime["runPromise"],
  locale: string,
  replaceId?: string,
): Pick<
  AssetUploadOptions<AssetStagedUpload>,
  "upload" | "publish" | "scanBeforeProcessing" | "supportedTypesOnly"
> => {
  const copy =
    AssetUploadTransportMessages[locale.startsWith("fr") ? "fr" : "en"];
  return {
    scanBeforeProcessing: true,
    supportedTypesOnly: true,
    upload: (file, { signal, onProgress }) =>
      run(
        AssetLibraryActions.use((transport) =>
          transport.upload(file, onProgress, replaceId),
        ),
        { signal },
      ),
    publish: (upload, signal, _onProcessing, onMalwareCheck) =>
      run(
        AssetLibraryActions.use((transport) =>
          transport.publish(upload, onMalwareCheck),
        ).pipe(
          Effect.map((result) =>
            result.status === "published"
              ? result
              : { status: "rejected" as const, message: copy[result.reason] },
          ),
        ),
        { signal },
      ),
  };
};

export const AssetInputEvents = UiSchema.TaggedEnum({
  Changed: { ids: Schema.Array(Schema.String) },
  Published: { assetId: Schema.String, file: redactedFile },
}).annotate({ identifier: "AssetInputEvents" });
export const AssetInputMessage = UiSchema.TaggedEnum({
  Open: {},
  Stage: { files },
  SetFiles: { files },
  Upload: {},
  Dismiss: {},
  Closed: {},
  RemoveJob: { id: Schema.Int },
  Retry: { id: Schema.Int },
  Changed: { ids: Schema.Array(Schema.String) },
  ...result,
}).annotate({ identifier: "AssetInputMessage" });

export const assetInputOptions = {
  name: "AssetInput",
  props: AssetInputPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    files,
    jobs: Schema.Array(AssetUploadJobSchema),
    nextId: Schema.Int,
  }).annotate({ identifier: "AssetInputModel" }),
  message: AssetInputMessage,
  events: AssetInputEvents,
  restore: false,
} as const;

type Model = typeof assetInputOptions.model.Type;
type Job = typeof AssetUploadJobSchema.Type;
type Message = typeof AssetInputMessage.Type;
type Events = typeof AssetInputEvents.Type;
type Update = Component.Update<Model, Message, Events, AssetInputSharedProps>;
const active = (job: Job) =>
  job.phase === "uploading" ||
  job.phase === "scanning" ||
  job.phase === "scanning-malware" ||
  job.phase === "processing";
export const canCloseAssetUpload = (jobs: readonly Job[]) =>
  jobs.some(({ phase }) => phase === "done") && !jobs.some(active);
const withJob = (model: Model, id: number, change: (job: Job) => Job) =>
  model.open
    ? {
        ...model,
        jobs: model.jobs.map((job) =>
          job.id === id && active(job) ? change(job) : job,
        ),
      }
    : model;
const initialPublicationPhase = (
  scan: AssetUploadProps["scanBeforeProcessing"],
): typeof AssetPublicationPhase.Type =>
  scan === "malware" ? "scanning-malware" : scan ? "scanning" : "processing";
const issue = (job: Job, publicationPhase: typeof AssetPublicationPhase.Type) =>
  RunAssetUpload.make({
    id: job.id,
    file: job.file,
    retryPublication: job.retryPublication ?? false,
    publicationPhase,
  });
const definition = Component.define(assetInputOptions);
const update: (
  ctx: Update,
  message: Message,
) => Model | Component.Step<Model, Message, Events, RunAssetUpload> =
  definition.update({
    Open: ($) =>
      $.props.uploader && !$.props.disabled && !$.model.open
        ? { ...$.model, open: true, files: [], jobs: [] }
        : $.model,
    Stage: ($, { files }) =>
      $.props.uploader && !$.props.disabled && files.length
        ? {
            ...$.model,
            open: true,
            jobs: $.model.open ? $.model.jobs : [],
            files: $.props.multiple ? files : files.slice(0, 1),
          }
        : $.model,
    SetFiles: ($, { files }) =>
      ($.model.open || $.props.uploadMode === "inline") &&
      $.props.uploader &&
      !$.props.disabled
        ? {
            ...$.model,
            open: true,
            files: $.props.multiple ? files : files.slice(0, 1),
          }
        : $.model,
    // Cancel work immediately, but keep the last view intact during the exit.
    Dismiss: ($) =>
      $.set({ ...$.model, open: false }).run(Command.interrupt(RunAssetUpload)),
    Closed: ($) =>
      $.model.open ? $.model : { ...$.model, files: [], jobs: [] },
    Upload: ($) => {
      if (
        !$.model.open ||
        !$.props.uploader ||
        $.props.disabled ||
        $.model.jobs.length ||
        !$.model.files.length ||
        hasInvalidAssetFiles(
          $.model.files,
          $.props.kind,
          $.props.uploader.supportedTypesOnly,
          $.props.accept,
        )
      )
        return $.model;
      const jobs = $.model.files.map((file, offset): Job => ({
        id: $.model.nextId + offset,
        file: Redacted.make(Redacted.value(file)),
        phase: "uploading",
      }));
      return $.set({
        ...$.model,
        files: [],
        jobs,
        nextId: $.model.nextId + jobs.length,
      }).run(
        ...jobs.map((job) =>
          issue(
            job,
            initialPublicationPhase($.props.uploader?.scanBeforeProcessing),
          ),
        ),
      );
    },
    RemoveJob: ($, { id }) =>
      $.model.open
        ? $.set({
            ...$.model,
            jobs: $.model.jobs.filter((job) => job.id !== id),
          }).run(Command.interrupt(RunAssetUpload, { id }))
        : $.model,
    Retry: ($, { id }) => {
      const job = $.model.jobs.find(
        (job) => job.id === id && job.phase === "error",
      );
      if (!$.model.open || !job || !$.props.uploader || $.props.disabled)
        return $.model;
      const publicationPhase = initialPublicationPhase(
        $.props.uploader.scanBeforeProcessing,
      );
      const next: Job = {
        ...job,
        phase: job.retryPublication ? publicationPhase : "uploading",
        progress: undefined,
      };
      return $.set({
        ...$.model,
        jobs: $.model.jobs.map((job) => (job.id === id ? next : job)),
      }).run(issue(next, publicationPhase));
    },
    Changed: ($, { ids }) =>
      $.props.disabled
        ? $.model
        : $.emit(
            AssetInputEvents.Changed({
              ids: $.props.multiple ? ids : ids.slice(0, 1),
            }),
          ),
    Progress: ($, { id, progress }) =>
      withJob($.model, id, (job) =>
        job.phase === "uploading" ? { ...job, progress } : job,
      ),
    Finalizing: ($, { id, phase }) =>
      withJob($.model, id, (job) => ({ ...job, phase })),
    Failed: ($, { id, retryPublication }) =>
      withJob($.model, id, (job) => ({
        ...job,
        phase: "error",
        retryPublication,
      })),
    Rejected: ($, { id, error }) =>
      withJob($.model, id, (job) => ({ ...job, phase: "rejected", error })),
    Completed: ($, { id, assetId }) => {
      if (!$.model.open) return $.model;
      const job = $.model.jobs.find((job) => job.id === id && active(job));
      return job
        ? $.set(
            withJob($.model, id, (job) => ({ ...job, phase: "done" })),
          ).emit(AssetInputEvents.Published({ assetId, file: job.file }))
        : $.model;
    },
  });

export const assetInputBehaviours = {
  init: (): Model => ({ open: false, files: [], jobs: [], nextId: 0 }),
  update,
};

export const assetUploadState = (
  job: Job,
  copy: ReturnType<typeof assetUploadMessages>,
) => {
  switch (job.phase) {
    case "uploading":
      return { status: "uploading" as const, progress: job.progress };
    case "processing":
    case "scanning":
    case "scanning-malware":
      return { status: job.phase };
    case "done":
      return { status: "done" as const };
    case "rejected":
      return {
        status: "error" as const,
        message: job.error ?? copy.publishError,
      };
    case "error":
      return {
        status: "error" as const,
        message: job.retryPublication ? copy.publishError : copy.uploadError,
      };
  }
};
