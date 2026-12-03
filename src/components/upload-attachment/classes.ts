import type { UploadAttachmentClassesOverrides } from "./schema";

export const uploadAttachmentClasses = {
  pendingIcon: "motion-safe:animate-spin",
  status: "text-muted-foreground mt-1 text-xs",
  progress: "accent-primary mt-2 h-1.5 w-full",
} as const;

export const resolveUploadAttachmentClasses = (
  overrides?: UploadAttachmentClassesOverrides,
) => ({
  ...uploadAttachmentClasses,
  ...overrides,
});
