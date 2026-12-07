import { Redacted, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  FilePickerFilesSchema,
  FilePickerPropsSchema,
  type FilePickerMessages,
  type FilePickerMessageTranslations,
  type FilePickerSharedProps,
} from "./schema";

const defaultMessages = {
  en: {
    accepts: (accepts: string) => `Accepts: ${accepts}`,
    chooseFile: "Choose file",
    chooseFiles: "Choose files",
    deleteFile: "Delete",
    dropFile: "Drag and drop a file here",
    dropFiles: "Drag and drop files here",
    replaceFile: "Replace file",
    unsupportedType: "Choose a supported file type.",
  },
  fr: {
    accepts: (accepts: string) => `Accepte : ${accepts}`,
    chooseFile: "Choisir un fichier",
    chooseFiles: "Choisir des fichiers",
    deleteFile: "Supprimer",
    dropFile: "Glissez-déposez un fichier ici",
    dropFiles: "Glissez-déposez des fichiers ici",
    replaceFile: "Remplacer le fichier",
    unsupportedType: "Choisissez un type de fichier pris en charge.",
  },
} satisfies Record<"en" | "fr", FilePickerMessages>;

export const filePickerMessages = (
  locale = "en",
  translations?: FilePickerMessageTranslations,
): FilePickerMessages => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...translations?.[locale.split("-")[0] ?? locale],
  ...translations?.[locale],
});

const formatBytes = (bytes: number, locale: string) => {
  const units = [
    "byte",
    "kilobyte",
    "megabyte",
    "gigabyte",
    "terabyte",
  ] as const;
  const index = Math.min(
    bytes === 0 ? 0 : Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value =
    index === 0 ? bytes : Number((bytes / 1024 ** index).toFixed(1));
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: units[index],
    unitDisplay: "short",
  }).format(value);
};

export const fileDescription = (file: File, locale: string) =>
  [
    (file.name.includes(".")
      ? file.name.split(".").pop()?.toUpperCase()
      : "") || file.type.split("/").pop()?.toUpperCase(),
    formatBytes(file.size, locale),
  ]
    .filter(Boolean)
    .join(" · ");

export const filePickerKey = ({ name, size, lastModified }: File) =>
  `${name}:${size}:${lastModified}`;

export const acceptsPickedFiles = (
  accept: string | undefined,
  files: readonly File[],
) => {
  const types =
    accept
      ?.toLowerCase()
      .split(",")
      .map((type) => type.trim())
      .filter(Boolean) ?? [];
  if (!types.length) return true;
  return files.every((file) => {
    const name = file.name.toLowerCase();
    const mimeType = file.type.toLowerCase();
    return types.some((type) =>
      type.startsWith(".")
        ? name.endsWith(type)
        : type.endsWith("/*")
          ? mimeType.startsWith(type.slice(0, -1))
          : mimeType === type,
    );
  });
};

export const mergePickedFiles = (
  files: readonly File[],
  added: readonly File[],
) =>
  Array.from(
    new Map(
      [...files, ...added].map((file) => [filePickerKey(file), file]),
    ).values(),
  );

export const FilePickerMessage = UiSchema.TaggedEnum({
  Selected: { files: FilePickerFilesSchema },
  Dropped: { files: FilePickerFilesSchema },
  Removed: { index: Schema.Int },
  Cleared: {},
  Blurred: {},
  DragEntered: {},
  DragLeft: {},
}).annotate({ identifier: "FilePickerMessage" });
export const FilePickerEvents = UiSchema.TaggedEnum({
  Change: { file: Schema.Redacted(Schema.File) },
  FilesChange: { files: FilePickerFilesSchema },
  Clear: {},
  Blur: {},
}).annotate({ identifier: "FilePickerEvents" });

const FilePickerModel = Schema.Struct({
  dragDepth: Schema.Int,
  rejected: Schema.Boolean,
  inputRevision: Schema.Int,
}).annotate({ identifier: "FilePickerModel" });

export const filePickerOptions = {
  name: "FilePicker",
  props: FilePickerPropsSchema,
  model: FilePickerModel,
  message: FilePickerMessage,
  events: FilePickerEvents,
  restore: false,
} as const;

type Message = typeof FilePickerMessage.Type;
type Event = typeof FilePickerEvents.Type;
type Model = typeof FilePickerModel.Type;
type Context = Component.Update<Model, Message, Event, FilePickerSharedProps>;
type Step = Component.Step<Model, Message, Event>;

const selectFiles = (
  $: Context,
  files: readonly File[],
  dropped: boolean,
): Step => {
  const events: Event[] = [];
  const rejected = !acceptsPickedFiles($.props.accept, files);
  if (files.length > 0 && !rejected) {
    if ($.props.multiple) {
      events.push(
        FilePickerEvents.FilesChange({
          files: Redacted.make(mergePickedFiles($.props.files ?? [], files)),
        }),
      );
    } else if (files[0]) {
      events.push(FilePickerEvents.Change({ file: Redacted.make(files[0]) }));
    }
  }
  if (dropped) events.push(FilePickerEvents.Blur());
  return $.set({
    dragDepth: dropped ? 0 : $.model.dragDepth,
    rejected,
    inputRevision: $.model.inputRevision + (rejected && !dropped ? 1 : 0),
  }).emit(...events);
};
export const filePickerBehaviours: {
  init: () => Model;
  update: (context: Context, message: Message) => Model | Step;
} = {
  init: () => ({ dragDepth: 0, rejected: false, inputRevision: 0 }),
  update: Component.define(filePickerOptions).update({
    Selected: ($, { files }) => selectFiles($, Redacted.value(files), false),
    Dropped: ($, { files }) => selectFiles($, Redacted.value(files), true),
    Removed: ($, { index }): Step =>
      $.set($.model).emit(
        FilePickerEvents.FilesChange({
          files: Redacted.make(
            ($.props.files ?? []).filter((_, position) => position !== index),
          ),
        }),
      ),
    Cleared: ($): Step =>
      $.set({ ...$.model, rejected: false }).emit(FilePickerEvents.Clear()),
    Blurred: ($): Step => $.set($.model).emit(FilePickerEvents.Blur()),
    DragEntered: ($) => ({ ...$.model, dragDepth: $.model.dragDepth + 1 }),
    DragLeft: ($) => ({
      ...$.model,
      dragDepth: Math.max(0, $.model.dragDepth - 1),
    }),
  }),
};
