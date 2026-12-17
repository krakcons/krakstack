"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
} from "react";
import {
  Binary,
  BookOpen,
  Box,
  CalendarDays,
  Captions,
  CloudUpload,
  FileArchive,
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
  FileIcon,
  FileAudio,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileUp,
  FileVideo,
  X,
} from "lucide-react";
import { Schema } from "effect";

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
import { Input } from "@/components/ui/input";

import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { resolveFileInputClasses } from "../classes";
import { fileType } from "../file-type";
import {
  fileDescription,
  filePickerKey,
  filePickerMessages,
  mergePickedFiles,
  acceptsPickedFiles,
} from "../index";
import type { FilePickerSharedProps } from "../schema";
export type {
  FilePickerMessages,
  FilePickerMessageOverrides,
  FilePickerMessageTranslations,
} from "../schema";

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

export const FileTypeIcon = ({ mimeType }: { mimeType: string }) => {
  const Icon = fileIcons[fileType(mimeType)];
  return <Icon aria-hidden="true" />;
};

export const FileThumbnail = ({ file }: { file: File }) => {
  const image = useRef<HTMLImageElement>(null);
  const isImage = fileType(file.type) === "image";
  useEffect(() => {
    const element = image.current;
    if (!element || typeof URL.createObjectURL !== "function") return;
    const url = URL.createObjectURL(file);
    element.src = url;
    return () => {
      element.removeAttribute("src");
      URL.revokeObjectURL(url);
    };
  }, [file, isImage]);
  return isImage ? (
    <img
      ref={image}
      alt=""
      className="size-9 shrink-0 rounded-md object-cover"
    />
  ) : (
    <FileTypeIcon mimeType={file.type} />
  );
};

export type FileInputProps = FilePickerSharedProps & {
  actions?: ReactNode;
  showAcceptHint?: boolean;
  onBlur?: () => void;
  onChange?: (file: File) => void;
  onClear: () => void;
  onFilesChange?: (files: File[]) => void;
  title: ReactNode;
};

export const FileInput = ({
  actions,
  classes: classOverrides,
  accept = "",
  canClear = true,
  file,
  files = [],
  id,
  image,
  invalid = false,
  locale: localeOverride,
  messages,
  multiple = false,
  name,
  onBlur,
  onChange,
  onClear,
  onFilesChange,
  required,
  showAcceptHint = true,
  showImageThumbnails,
  title,
}: FileInputProps) => {
  const fileInputClasses = resolveFileInputClasses(classOverrides);
  const locale = useKrakstackLocale(localeOverride);
  const labels = filePickerMessages(locale, messages);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState(false);
  const imageEnabled = image !== undefined;
  const objectUrl = useMemo(
    () => (file && imageEnabled ? URL.createObjectURL(file) : undefined),
    [file, imageEnabled],
  );

  useEffect(
    () => () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    },
    [objectUrl],
  );

  const imageUrl = objectUrl ?? image?.src;
  const selected = Boolean(file || imageUrl);

  const selectFiles = (nextFiles: FileList | readonly File[]) => {
    const selectedFiles = Array.from(nextFiles);
    const accepted = acceptsPickedFiles(accept, selectedFiles);
    setRejected(!accepted);
    if (!accepted || !selectedFiles.length) return accepted;
    if (multiple) {
      onFilesChange?.(mergePickedFiles(files, selectedFiles));
    } else if (selectedFiles[0]) {
      onChange?.(selectedFiles[0]);
    }
    return true;
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setDragging(false);
    selectFiles(event.dataTransfer.files);
    onBlur?.();
  };

  const clear = () => {
    setRejected(false);
    onClear();
    if (inputRef.current) inputRef.current.value = "";
  };

  const input = (
    <Input
      ref={inputRef}
      className="sr-only"
      hidden={!multiple && selected}
      id={id}
      name={name}
      type="file"
      accept={accept}
      multiple={multiple}
      required={required && (multiple ? files.length === 0 : !selected)}
      onBlur={onBlur}
      onChange={(event) => {
        const accepted = event.target.files && selectFiles(event.target.files);
        if (!accepted || multiple || !name) event.target.value = "";
      }}
      aria-invalid={invalid || rejected}
    />
  );

  const dropzone = (
    <div
      className="bg-muted/30 data-[dragging=true]:bg-muted flex min-h-32 min-w-0 flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center transition-colors"
      data-dragging={dragging}
      onDragEnter={(event) => {
        event.preventDefault();
        dragDepthRef.current += 1;
        setDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
        if (dragDepthRef.current === 0) setDragging(false);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
    >
      <CloudUpload className="text-muted-foreground size-6" />
      <div className="max-w-full min-w-0">
        <p className="text-sm font-medium">
          {multiple ? labels.dropFiles : labels.dropFile}
        </p>
        {showAcceptHint && accept && (
          <p className="text-muted-foreground text-xs [overflow-wrap:anywhere]">
            {labels.accepts(accept)}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
        >
          <FileUp data-icon="inline-start" />
          {multiple ? labels.chooseFiles : labels.chooseFile}
        </Button>
        {actions}
      </div>
      {rejected && (
        <p role="alert" className="text-destructive text-sm">
          {labels.unsupportedType}
        </p>
      )}
    </div>
  );

  if (multiple) {
    return (
      <div className={fileInputClasses.root}>
        {dropzone}
        {input}
        {files.length > 0 ? (
          <AttachmentGroup
            className={`w-full px-1 focus-within:mask-none ${fileInputClasses.files}`}
          >
            {files.map((selectedFile) => (
              <Attachment
                key={filePickerKey(selectedFile)}
                className="focus-within:ring-0"
                state={invalid ? "error" : "idle"}
              >
                <AttachmentMedia>
                  {showImageThumbnails ? (
                    <FileThumbnail file={selectedFile} />
                  ) : (
                    <FileTypeIcon mimeType={selectedFile.type} />
                  )}
                </AttachmentMedia>
                <AttachmentContent>
                  <AttachmentTitle>{selectedFile.name}</AttachmentTitle>
                  <AttachmentDescription>
                    {fileDescription(selectedFile, locale)}
                  </AttachmentDescription>
                </AttachmentContent>
                <AttachmentActions>
                  <AttachmentAction
                    type="button"
                    aria-label={`${labels.deleteFile} ${selectedFile.name}`}
                    onClick={() =>
                      onFilesChange?.(
                        files.filter((candidate) => candidate !== selectedFile),
                      )
                    }
                  >
                    <X aria-hidden="true" />
                  </AttachmentAction>
                </AttachmentActions>
              </Attachment>
            ))}
          </AttachmentGroup>
        ) : null}
      </div>
    );
  }

  return (
    <>
      {!selected ? (
        dropzone
      ) : (
        <Attachment
          className="w-full focus-within:ring-0"
          orientation="horizontal"
          state={invalid ? "error" : "done"}
        >
          <AttachmentMedia
            variant={image ? "image" : "icon"}
            className={
              image
                ? "aspect-auto max-w-full border [&_img]:aspect-auto! [&_img]:object-contain!"
                : undefined
            }
            style={
              image
                ? {
                    width: image.width,
                    aspectRatio: `${image.width} / ${image.height}`,
                  }
                : undefined
            }
          >
            {image && imageUrl ? (
              <img
                src={imageUrl}
                alt={image.alt}
                width={image.width}
                height={image.height}
                className="size-full object-contain"
              />
            ) : file && showImageThumbnails ? (
              <FileThumbnail file={file} />
            ) : (
              <FileTypeIcon mimeType={file?.type ?? ""} />
            )}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{file?.name ?? title}</AttachmentTitle>
            {file ? (
              <AttachmentDescription className="break-words">
                {fileDescription(file, locale)}
              </AttachmentDescription>
            ) : null}
          </AttachmentContent>
          {canClear && (
            <AttachmentActions className="ml-auto">
              <AttachmentAction
                type="button"
                aria-label={`${labels.deleteFile} ${Schema.is(Schema.String)(title) ? title : ""}`}
                onClick={clear}
              >
                <X aria-hidden="true" />
              </AttachmentAction>
            </AttachmentActions>
          )}
        </Attachment>
      )}
      {input}
    </>
  );
};
