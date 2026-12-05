import type { UploadAttachmentClassesOverrides } from "./schema";

export const uploadAttachmentStatusRowClass = "mt-1 flex items-center gap-2";

export const uploadAttachmentClasses = {
  pendingIcon: "motion-safe:animate-spin",
  status: "text-muted-foreground text-xs",
  progress:
    "accent-primary h-1.5 min-w-0 flex-1 overflow-hidden rounded-full [&:not(:indeterminate)]:appearance-none [&:not(:indeterminate)]:bg-muted [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary",
} as const;

export const resolveUploadAttachmentClasses = (
  overrides?: UploadAttachmentClassesOverrides,
) => ({
  ...uploadAttachmentClasses,
  ...overrides,
});
