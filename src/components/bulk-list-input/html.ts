import { Redacted } from "effect";
import { Html } from "effect/ui/html";
import { Upload } from "lucide";
import { buttonVariants } from "@/components/effectcn/button";
import { inputVariants } from "@/components/effectcn/input";
import { createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import { resolveBulkListInputClasses } from "./classes";
import {
  bulkListInputBehaviours,
  bulkListInputOptions,
  BulkListInputMessage as Message,
} from "./index";

export { parseBulkList, type BulkListResult } from "./index";
export type { BulkListInputSharedProps as BulkListInputProps } from "./schema";

const UploadIcon = createLucideIcon(Upload);
export const BulkListInput = Html.component(bulkListInputOptions).make({
  ...bulkListInputBehaviours,
  view: (h, reset) => {
    const bulkListInputClasses = resolveBulkListInputClasses(h.props.classes);
    const p = h.props;
    const id = p.id ?? h.id("text");
    const filesDisabled = p.disabled || p.readOnly || p.files?.disabled;
    const root = h.div
      .attr("data-slot", "bulk-list-input")
      .class(cn(bulkListInputClasses.root, p.containerClassName));
    return (
      // FileDrop rejects multi-file batches in single mode; this drop target
      // forwards the complete batch for host validation, like the React view.
      (
        p.files
          ? root
              .dropTarget({ accepts: ["Files"], dropEffect: "copy" })
              .on("drop", ({ files }) =>
                Message.FilesProvided({
                  files: Redacted.make(files),
                  reset: false,
                }),
              )
          : root
      ).children(
        h.div
          .attr("data-slot", "bulk-list-header")
          .class(
            "flex flex-wrap items-center justify-between gap-2 empty:hidden",
          )
          .children(
            p.label &&
              h.label
                .attr("for", id)
                .class("text-sm font-medium")
                .children(p.label),
            p.files &&
              h.label
                .class(
                  cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "focus-within:ring-ring relative focus-within:ring-2",
                    filesDisabled && "cursor-not-allowed opacity-50",
                  ),
                )
                .children(
                  h.input
                    .key(String(reset))
                    .class("sr-only")
                    .attrs({
                      type: "file",
                      accept: p.files.accept,
                      multiple: p.files.multiple ? "" : undefined,
                    })
                    .disabled(Boolean(filesDisabled))
                    .on("change", ({ files }) =>
                      Message.FilesProvided({
                        files: Redacted.make(files),
                        reset: true,
                      }),
                    ),
                  UploadIcon(h),
                  p.files.label,
                ),
          ),
        h.textarea
          .attr("data-component", "bulk-list-textarea")
          .class(
            inputVariants({
              class: cn(
                "h-auto min-h-20 py-2 disabled:opacity-50",
                p.className,
              ),
            }),
          )
          .attrs({
            id,
            name: p.name,
            rows: p.rows?.toString(),
            maxlength: p.maxLength?.toString(),
            required: p.required ? "" : undefined,
            readonly: p.readOnly ? "" : undefined,
            placeholder: p.placeholder,
            spellcheck:
              p.spellCheck === undefined ? undefined : String(p.spellCheck),
          })
          .disabled(p.disabled ?? false)
          .value(p.value)
          .on("input", ({ value }) => Message.Edited({ value })),
      )
    );
  },
});
