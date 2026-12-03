"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
} from "react";
import { CloudUpload, FileIcon, FileUp, ImageUp, Trash2 } from "lucide-react";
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
import { resolveFileInputClasses } from "./classes";
import {
  fileDescription,
  filePickerKey,
  filePickerMessages,
  mergePickedFiles,
} from "./index";
import type { FilePickerSharedProps } from "./schema";
export type {
  FilePickerMessages,
  FilePickerMessageOverrides,
  FilePickerMessageTranslations,
} from "./schema";

export type FileInputProps = FilePickerSharedProps & {
  onBlur?: () => void;
  onChange?: (file: File) => void;
  onClear: () => void;
  onFilesChange?: (files: File[]) => void;
  title: ReactNode;
};

export const FileInput = ({
  classes: classOverrides,
  accept = "",
  canClear = false,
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
  title,
}: FileInputProps) => {
  const fileInputClasses = resolveFileInputClasses(classOverrides);
  const locale = useKrakstackLocale(localeOverride);
  const labels = filePickerMessages(locale, messages);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const [dragging, setDragging] = useState(false);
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
    if (multiple) {
      onFilesChange?.(mergePickedFiles(files, selectedFiles));
    } else if (selectedFiles[0]) {
      onChange?.(selectedFiles[0]);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setDragging(false);
    selectFiles(event.dataTransfer.files);
    onBlur?.();
  };

  const clear = () => {
    onClear();
    if (inputRef.current) inputRef.current.value = "";
  };

  const input = (
    <Input
      ref={inputRef}
      className="sr-only"
      id={id}
      name={name}
      type="file"
      accept={accept}
      multiple={multiple}
      required={required && (!multiple || files.length === 0)}
      onBlur={onBlur}
      onChange={(event) => {
        if (event.target.files) selectFiles(event.target.files);
        if (multiple) event.target.value = "";
      }}
      aria-invalid={invalid}
    />
  );

  if (multiple) {
    return (
      <div className={fileInputClasses.root}>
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
            dragDepthRef.current -= 1;
            if (dragDepthRef.current <= 0) {
              dragDepthRef.current = 0;
              setDragging(false);
            }
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
        >
          <CloudUpload className="text-muted-foreground size-6" />
          <div className="max-w-full min-w-0">
            <p className="text-sm font-medium">{labels.dropFiles}</p>
            <p className="text-muted-foreground max-w-full text-xs [overflow-wrap:anywhere]">
              {labels.accepts(accept)}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => inputRef.current?.click()}
          >
            <FileUp data-icon="inline-start" />
            {labels.chooseFiles}
          </Button>
          {input}
        </div>
        {files.length > 0 ? (
          <AttachmentGroup>
            {files.map((selectedFile) => (
              <Attachment
                key={filePickerKey(selectedFile)}
                state={invalid ? "error" : "idle"}
              >
                <AttachmentMedia>
                  <FileIcon />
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
                    <Trash2 />
                  </AttachmentAction>
                </AttachmentActions>
              </Attachment>
            ))}
          </AttachmentGroup>
        ) : null}
      </div>
    );
  }

  if (!selected) {
    return (
      <div
        className="bg-muted/30 data-[dragging=true]:bg-muted flex min-h-32 flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center transition-colors"
        data-dragging={dragging}
        onDragEnter={(event) => {
          event.preventDefault();
          dragDepthRef.current += 1;
          setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          dragDepthRef.current -= 1;
          if (dragDepthRef.current <= 0) {
            dragDepthRef.current = 0;
            setDragging(false);
          }
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <CloudUpload className="text-muted-foreground size-6" />
        <div>
          <p className="text-sm font-medium">{labels.dropFile}</p>
          <p className="text-muted-foreground text-xs">
            {labels.accepts(accept)}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
        >
          <FileUp data-icon="inline-start" />
          {labels.chooseFile}
        </Button>
        {input}
      </div>
    );
  }

  return (
    <>
      <Attachment
        className="w-full"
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
          ) : (
            <FileIcon />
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
        <AttachmentActions className="ml-auto gap-1">
          <AttachmentAction
            type="button"
            aria-label={labels.replaceFile}
            onClick={() => inputRef.current?.click()}
          >
            {image ? <ImageUp /> : <FileUp />}
          </AttachmentAction>
          {canClear ? (
            <AttachmentAction
              type="button"
              aria-label={`${labels.deleteFile} ${Schema.is(Schema.String)(title) ? title : ""}`}
              onClick={clear}
            >
              <Trash2 />
            </AttachmentAction>
          ) : null}
        </AttachmentActions>
      </Attachment>
      {input}
    </>
  );
};
