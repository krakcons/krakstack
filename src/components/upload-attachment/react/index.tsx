import {
  Check,
  File,
  LoaderCircle,
  RotateCcw,
  TriangleAlert,
  X,
} from "lucide-react";
import { useId, type ReactNode } from "react";

import {
  Attachment,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import {
  resolveUploadAttachmentClasses,
  uploadAttachmentStatusRowClass,
} from "../classes";
import { getUploadAttachmentPresentation } from "../index";
import type { UploadAttachmentSharedProps } from "../schema";
export type { UploadAttachmentState, UploadAttachmentMessages } from "../schema";

export type UploadAttachmentProps = UploadAttachmentSharedProps & {
  fileIcon?: ReactNode;
  onCancel?: () => void;
  onRetry?: () => void;
  onRemove?: () => void;
};

/** Controlled presentation. The host owns transport, cancellation and retry policy. */
export const UploadAttachment = ({
  classes: classOverrides,
  name,
  description,
  fileIcon,
  state,
  disabled,
  onCancel,
  onRetry,
  onRemove,
  className,
  locale: override,
  messages,
}: UploadAttachmentProps) => {
  const uploadAttachmentClasses =
    resolveUploadAttachmentClasses(classOverrides);
  const locale = useKrakstackLocale(override);
  const id = useId();
  const { copy, busy, progress, status, retry } =
    getUploadAttachmentPresentation(state, locale, messages);
  return (
    <Attachment
      data-component="upload-attachment"
      state={
        state.status === "scanning" || state.status === "scanning-malware"
          ? "processing"
          : state.status === "cancelled"
            ? "idle"
            : state.status
      }
      className={className}
      aria-labelledby={`${id}-name`}
    >
      <AttachmentMedia>
        {fileIcon ??
          (state.status === "done" ? (
            <Check aria-hidden="true" />
          ) : state.status === "error" ? (
            <TriangleAlert aria-hidden="true" />
          ) : busy ? (
            <LoaderCircle
              aria-hidden="true"
              className={uploadAttachmentClasses.pendingIcon}
            />
          ) : (
            <File aria-hidden="true" />
          ))}
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle id={`${id}-name`} title={name}>
          {name}
        </AttachmentTitle>
        {description ? (
          <AttachmentDescription>{description}</AttachmentDescription>
        ) : null}
        <div className={uploadAttachmentStatusRowClass}>
          <p
            data-slot="upload-attachment-status"
            role={state.status === "error" ? "alert" : "status"}
            className={uploadAttachmentClasses.status}
          >
            {status}
          </p>
          {state.status === "uploading" ? (
            <progress
              data-slot="upload-attachment-progress"
              className={uploadAttachmentClasses.progress}
              aria-label={`${copy.uploading}: ${name}`}
              max={100}
              value={progress}
            />
          ) : null}
        </div>
      </AttachmentContent>
      <AttachmentActions>
        {busy && onCancel ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={disabled}
            aria-label={`${copy.cancel}: ${name}`}
            onClick={onCancel}
          >
            <X aria-hidden="true" />
          </Button>
        ) : null}
        {retry && onRetry ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={disabled}
            aria-label={`${copy.retry}: ${name}`}
            onClick={onRetry}
          >
            <RotateCcw aria-hidden="true" />
          </Button>
        ) : null}
        {!busy && onRemove ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={disabled}
            aria-label={`${copy.remove}: ${name}`}
            onClick={onRemove}
          >
            <X aria-hidden="true" />
          </Button>
        ) : null}
      </AttachmentActions>
    </Attachment>
  );
};
