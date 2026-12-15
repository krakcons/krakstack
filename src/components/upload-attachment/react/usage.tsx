import {
  UploadAttachment,
  type UploadAttachmentState,
} from "@krak-stack/registry/upload-attachment/react";

export const UploadRow = ({
  file,
  state,
  cancelUpload,
  retryUpload,
}: {
  file: File;
  state: UploadAttachmentState;
  cancelUpload: () => void;
  retryUpload: () => void;
}) => (
  <UploadAttachment
    name={file.name}
    state={state}
    onCancel={cancelUpload}
    onRetry={retryUpload}
  />
);
