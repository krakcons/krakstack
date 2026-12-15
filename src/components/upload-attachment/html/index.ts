import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  Check,
  File as FileIcon,
  LoaderCircle,
  RotateCcw,
  TriangleAlert,
  X,
} from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  resolveUploadAttachmentClasses,
  uploadAttachmentStatusRowClass,
} from "../classes";
import {
  UploadAttachmentAction,
  getUploadAttachmentPresentation,
  uploadAttachmentBehaviours,
  uploadAttachmentOptions,
} from "../index";

export type { UploadAttachmentState, UploadAttachmentMessages } from "../schema";
export { UploadAttachmentStateSchema } from "../schema";
export { UploadAttachmentAction } from "../index";

const props = Schema.Struct({
  ...uploadAttachmentOptions.props.fields,
  canCancel: Schema.optional(Schema.Boolean),
  canRetry: Schema.optional(Schema.Boolean),
  canRemove: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "UploadAttachmentHtmlProps" });
export type UploadAttachmentProps = typeof props.Type;

export const UploadAttachment = Html.component({
  ...uploadAttachmentOptions,
  props,
  slots: ["fileIcon"],
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...uploadAttachmentBehaviours,
  view: (h) => {
    const uploadAttachmentClasses = resolveUploadAttachmentClasses(
      h.props.classes,
    );
    const { name, description, state, disabled, className, locale, messages } =
      h.props;
    const { busy, copy, progress, retry, status } =
      getUploadAttachmentPresentation(
        state,
        locale ?? h.reads.localeConfig?.locale,
        messages,
      );
    const id = h.id("name");
    const action = (
      label: string,
      onPress: typeof UploadAttachmentAction.Type,
    ) =>
      Button(h, {
        variant: "ghost",
        size: "icon-sm",
        props: { type: "button", disabled },
        onPress,
      })
        .attr("aria-label", `${label}: ${name}`)
        .children(onPress._tag === "Retry" ? RotateCcw(h) : X(h));
    return h.div
      .class(
        cn("flex min-w-0 items-start gap-3 rounded-lg border p-3", className),
      )
      .attrs({
        "data-component": "upload-attachment",
        "data-state": state.status,
        "aria-labelledby": id,
      })
      .children(
        h.span
          .class("bg-muted grid size-9 shrink-0 place-items-center rounded-md")
          .children(
            // Effect UI outlets exist even when no slot content was passed.
            h.span.class("peer empty:hidden").children(h.slots.fileIcon),
            h.span.class("peer-[:not(:empty)]:hidden").children(
              state.status === "done"
                ? Check(h, { size: 18 })
                : state.status === "error"
                  ? TriangleAlert(h, { size: 18 })
                  : busy
                    ? LoaderCircle(h, {
                        size: 18,
                        className: uploadAttachmentClasses.pendingIcon,
                      })
                    : FileIcon(h, { size: 18 }),
            ),
          ),
        h.div.class("min-w-0 flex-1").children(
          h.p.id(id).class("truncate text-sm font-medium").children(name),
          description &&
            h.p.class("text-muted-foreground text-xs").children(description),
          h.div.class(uploadAttachmentStatusRowClass).children(
            h.p
              .attrs({
                "data-slot": "upload-attachment-status",
                role: state.status === "error" ? "alert" : "status",
              })
              .class(uploadAttachmentClasses.status)
              .children(status),
            state.status === "uploading" &&
              h.progress
                .attrs({
                  "data-slot": "upload-attachment-progress",
                  "aria-label": `${copy.uploading}: ${name}`,
                  max: "100",
                  value: progress?.toString(),
                })
                .class(uploadAttachmentClasses.progress),
          ),
        ),
        h.div
          .class("flex items-center gap-1")
          .children(
            busy &&
              h.props.canCancel &&
              action(copy.cancel, UploadAttachmentAction.Cancel()),
            retry &&
              h.props.canRetry &&
              action(copy.retry, UploadAttachmentAction.Retry()),
            !busy &&
              h.props.canRemove &&
              action(copy.remove, UploadAttachmentAction.Remove()),
          ),
      );
  },
});
