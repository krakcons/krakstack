import type { ImageCropEditorClassesOverrides } from "./schema";

export const imageCropEditorClasses = {
  root: "grid min-w-0 gap-4",
  viewport:
    "bg-muted mx-auto w-full max-w-md touch-none overflow-hidden rounded-lg border select-none",
  hint: "text-muted-foreground text-sm",
  controls: "grid min-w-0 gap-3",
  control: "grid gap-1 text-sm",
  slider: "accent-primary w-full",
  actions: "flex flex-wrap gap-2",
} as const;

export const resolveImageCropEditorClasses = (
  overrides?: ImageCropEditorClassesOverrides,
) => ({
  ...imageCropEditorClasses,
  ...overrides,
});
