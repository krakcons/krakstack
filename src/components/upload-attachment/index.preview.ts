import { m } from "@/paraglide/messages";
import type { UploadAttachmentState } from "./schema";

export const initialUpload: UploadAttachmentState = {
  status: "uploading",
  progress: 42,
};
export const retryUpload: UploadAttachmentState = {
  status: "uploading",
  progress: 0,
};
export const cancelledUpload: UploadAttachmentState = { status: "cancelled" };
export const uploadPreviewProps = {
  name: "example-report.pdf",
  description: "PDF · 240 KB",
};

export const uploadExamples = () =>
  [
    {
      key: "progress",
      label: m.new_components_upload_progress(),
      state: initialUpload,
    },
    {
      key: "scanning",
      label: m.new_components_upload_scanning(),
      state: { status: "scanning" },
    },
    {
      key: "scanning-malware",
      label: m.new_components_upload_scanning_malware(),
      state: { status: "scanning-malware" },
    },
    {
      key: "processing",
      label: m.new_components_upload_processing(),
      state: { status: "processing" },
    },
    {
      key: "done",
      label: m.new_components_upload_done(),
      state: { status: "done" },
    },
    {
      key: "error",
      label: m.new_components_upload_error(),
      state: { status: "error", message: m.new_components_upload_failure() },
    },
  ] as const satisfies ReadonlyArray<{
    key: string;
    label: string;
    state: UploadAttachmentState;
  }>;
