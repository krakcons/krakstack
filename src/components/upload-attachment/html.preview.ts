import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { UploadAttachment } from "./html";
import {
  cancelledUpload,
  initialUpload,
  retryUpload,
  uploadExamples,
  uploadPreviewProps,
} from "./index.preview";
import { UploadAttachmentStateSchema } from "./schema";

const Message = UiSchema.TaggedEnum({
  Changed: { state: UploadAttachmentStateSchema },
}).annotate({ identifier: "UploadAttachmentPreviewMessage" });

export const Preview = Html.component({
  name: "UploadAttachmentPreview",
  model: UploadAttachmentStateSchema,
  message: Message,
}).make({
  init: () => initialUpload,
  update: { Changed: (_, { state }) => state },
  view: (h, state) =>
    h.div.class("mx-auto grid max-w-lg gap-4").children(
      UploadAttachment(h, {
        props: {
          ...uploadPreviewProps,
          locale: getLocale(),
          state,
          canCancel: true,
          canRetry: true,
        },
        onEmit: {
          Cancel: () => Message.Changed({ state: cancelledUpload }),
          Retry: () => Message.Changed({ state: retryUpload }),
          Remove: () => Message.Changed({ state }),
        },
      }),
      h.div.class("flex flex-wrap gap-2").children(
        uploadExamples().map((example) =>
          Button(h, {
            variant: "outline",
            size: "sm",
            props: { type: "button" },
            onPress: Message.Changed({ state: example.state }),
          })
            .key(example.key)
            .children(example.label),
        ),
      ),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.new_components_upload_help()),
    ),
});
