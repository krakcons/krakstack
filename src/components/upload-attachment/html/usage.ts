import { Html } from "effect/ui/html";
import {
  UploadAttachment,
  UploadAttachmentAction,
  UploadAttachmentStateSchema,
} from "@krak-stack/registry/upload-attachment/html";

export const ReportUpload = Html.component({
  name: "ReportUpload",
  model: UploadAttachmentStateSchema,
  message: UploadAttachmentAction,
}).make({
  init: () => ({ status: "uploading", progress: 42 }),
  update: {
    Cancel: () => ({ status: "cancelled" }),
    Retry: () => ({ status: "uploading", progress: 0 }),
    Remove: () => ({ status: "idle" }),
  },
  view: (h, state) =>
    UploadAttachment(h, {
      props: { name: "report.pdf", state, canCancel: true, canRetry: true },
      onEmit: (event) => event,
    }),
});
