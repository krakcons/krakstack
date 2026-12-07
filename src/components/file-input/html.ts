import { Effect, Redacted, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button, buttonVariants } from "@/components/effectcn/button";
import {
  FileDropHint,
  FileDropIcon,
  FileDropTitle,
  fileDropZoneClass,
} from "@/components/effectcn/file-drop";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  CloudUpload as UploadIcon,
  File as FileIcon,
  Captions,
  Binary,
  BookOpen,
  Box,
  CalendarDays,
  Contact,
  Database,
  Disc3,
  FileCode,
  FileJson,
  FileTerminal,
  FileType,
  Globe,
  Mail,
  Package,
  Presentation,
  FileArchive,
  FileAudio,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  FileUp as ChooseIcon,
  X as RemoveIcon,
} from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import { resolveFileInputClasses } from "./classes";
import { fileType } from "./file-type";
import {
  FilePickerMessage,
  fileDescription,
  filePickerBehaviours,
  filePickerKey,
  filePickerMessages,
  filePickerOptions,
} from "./index";

export { FilePickerEvents } from "./index";
export type {
  FilePickerMessages,
  FilePickerMessageTranslations,
  FilePickerMessageOverrides,
} from "./schema";

const fileIcons = {
  file: FileIcon,
  archive: FileArchive,
  binary: Binary,
  book: BookOpen,
  calendar: CalendarDays,
  code: FileCode,
  contact: Contact,
  database: Database,
  disc: Disc3,
  font: FileType,
  json: FileJson,
  mail: Mail,
  model: Box,
  package: Package,
  presentation: Presentation,
  script: FileTerminal,
  web: Globe,
  image: FileImage,
  video: FileVideo,
  audio: FileAudio,
  caption: Captions,
  spreadsheet: FileSpreadsheet,
  document: FileText,
};
export const fileTypeIconRenderer = (mimeType: string) =>
  fileIcons[fileType(mimeType)];
export const FileTypeIcon = <Msg>(h: Html.H<Msg>, mimeType: string) =>
  fileTypeIconRenderer(mimeType)(h, { size: 18 });

const PreviewFile = Mount.make(
  "FilePickerPreviewFile",
  { args: { file: Schema.Redacted(Schema.File) } },
  (image: HTMLImageElement, _, changes) =>
    Effect.gen(function* () {
      let url: string | undefined;
      yield* Effect.addFinalizer(() =>
        Effect.sync(() => {
          if (url) URL.revokeObjectURL(url);
        }),
      );
      yield* changes.pipe(
        Stream.runForEach(({ file }) =>
          Effect.sync(() => {
            if (url) URL.revokeObjectURL(url);
            url = URL.createObjectURL(Redacted.value(file));
            image.src = url;
          }),
        ),
      );
      return Component.noop;
    }),
);

export const FileThumbnail = <Msg>(h: Html.H<Msg>, file: File) =>
  fileType(file.type) === "image"
    ? h.img
        .class("size-9 shrink-0 rounded-md object-cover")
        .attr("alt", "")
        .onMount(PreviewFile({ file: Redacted.make(file) }))
    : FileTypeIcon(h, file.type);

const props = Schema.Struct({
  ...filePickerOptions.props.fields,
  title: Schema.String,
  showAcceptHint: Schema.optionalKey(Schema.Boolean),
}).annotate({ identifier: "FilePickerHtmlProps" });
export type FileInputProps = typeof props.Type;

export const FileInput = Html.component({
  ...filePickerOptions,
  props,
  slots: ["actions"],
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...filePickerBehaviours,
  view: (h, { dragDepth, rejected, inputRevision }) => {
    const fileInputClasses = resolveFileInputClasses(h.props.classes);
    const p = h.props;
    const locale = p.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = filePickerMessages(locale, p.messages);
    const files = p.files ?? [];
    const icon = (file?: globalThis.File) =>
      file && p.showImageThumbnails
        ? FileThumbnail(h, file)
        : FileTypeIcon(h, file?.type ?? "");
    const selected = !p.multiple && Boolean(p.file ?? p.image?.src);
    const inputLabel = p.multiple ? copy.chooseFiles : copy.chooseFile;
    // Kit FileDrop's temporary picker cannot carry this input's form name,
    // required state, or blur event. The shared model validates both paths.
    const chooser = h.label
      .class(
        cn(
          buttonVariants({ variant: "outline" }),
          "focus-within:ring-ring relative cursor-pointer overflow-hidden focus-within:ring-2",
        ),
      )
      .children(
        ChooseIcon(h),
        inputLabel,
        h.input
          .key(String(inputRevision))
          .id(p.id)
          .class("absolute inset-0 z-10 size-full cursor-pointer opacity-0")
          .attrs({
            type: "file",
            name: p.name,
            accept: p.accept,
            multiple: p.multiple ? "" : undefined,
            required:
              p.required && !p.file && files.length === 0 && !p.image?.src
                ? ""
                : undefined,
            "aria-invalid": p.invalid || rejected ? "true" : "false",
            "aria-label": inputLabel,
          })
          .value("")
          .on("blur", FilePickerMessage.Blurred())
          .on("change", ({ files }) =>
            FilePickerMessage.Selected({ files: Redacted.make(files) }),
          ),
      );
    const remove = (label: string, onPress: typeof FilePickerMessage.Type) =>
      Button(h, {
        variant: "ghost",
        size: "icon-sm",
        props: { type: "button" },
        onPress,
      })
        .attr("aria-label", label)
        .children(RemoveIcon(h));
    const attachment = (name: string, file?: globalThis.File) =>
      h.div
        .class("min-w-0 flex-1")
        .children(
          h.p.class("break-words text-sm font-medium").children(name),
          file &&
            h.p
              .class("text-muted-foreground break-words text-xs")
              .children(fileDescription(file, locale)),
        );
    const dropzone = h.div
      .class(cn(fileDropZoneClass, "min-h-32 min-w-0"))
      .attrs({
        "data-dragging": dragDepth > 0 ? "true" : "false",
        "data-drag-over": dragDepth > 0 ? "" : undefined,
      })
      .dropTarget({ accepts: ["Files"], dropEffect: "copy" })
      .on("dragenter", FilePickerMessage.DragEntered())
      .on("dragleave", FilePickerMessage.DragLeft())
      .on("drop", ({ files }) =>
        FilePickerMessage.Dropped({ files: Redacted.make(files) }),
      )
      .children(
        FileDropIcon(h).children(UploadIcon(h)),
        h.div
          .class("min-w-0")
          .children(
            FileDropTitle(h).children(
              p.multiple ? copy.dropFiles : copy.dropFile,
            ),
            p.showAcceptHint !== false &&
              p.accept &&
              FileDropHint(h, { class: "break-words" }).children(
                copy.accepts(p.accept ?? ""),
              ),
          ),
        h.div
          .class("flex flex-wrap items-center justify-center gap-2")
          .children(chooser, h.slots.actions),
        rejected &&
          h.p
            .attr("role", "alert")
            .class("text-destructive text-sm")
            .children(copy.unsupportedType),
      );
    const preview =
      p.image && (p.file || p.image.src)
        ? h.img.class("h-auto max-w-full rounded border object-contain").attrs({
            alt: p.image.alt,
            width: String(p.image.width),
            height: String(p.image.height),
            src: p.file ? undefined : p.image.src,
          })
        : null;
    return h.div.class(fileInputClasses.root).children(
      selected
        ? h.div
            .class("flex flex-wrap items-center gap-3 rounded-lg border p-3")
            .children(
              preview && p.file
                ? preview.onMount(PreviewFile({ file: Redacted.make(p.file) }))
                : (preview ?? icon(p.file)),
              attachment(p.file?.name ?? p.title, p.file),
              p.canClear !== false &&
                remove(
                  `${copy.deleteFile} ${p.title}`,
                  FilePickerMessage.Cleared(),
                ),
            )
        : dropzone,
      p.multiple &&
        files.length > 0 &&
        h.ul.class("grid gap-2").children(
          files.map((file, index) =>
            h.li
              .key(`${filePickerKey(file)}:${index}`)
              .class("flex items-center gap-3 rounded-lg border p-3")
              .children(
                icon(file),
                attachment(file.name, file),
                remove(
                  `${copy.deleteFile} ${file.name}`,
                  FilePickerMessage.Removed({ index }),
                ),
              ),
          ),
        ),
    );
  },
});
