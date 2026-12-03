import type { EmailEditorClassesOverrides } from "./schema";

export const emailEditorClasses = {
  inspectorField: "grid min-w-0 gap-1.5 text-xs font-medium",
  inspector: "min-w-0 space-y-4",
  sectionHeading: "text-xs font-medium",
  previewPlaceholder: "p-8 text-center text-sm",
  image: "inline-block max-w-full",
  metadata: "text-muted-foreground text-xs",
  actionGrid: "grid grid-cols-2 gap-2",
  error: "text-destructive text-xs",
} as const;

export const resolveEmailEditorClasses = (
  overrides?: EmailEditorClassesOverrides,
) => ({
  ...emailEditorClasses,
  ...overrides,
});
