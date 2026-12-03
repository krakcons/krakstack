import type { RichTextEditorClassesOverrides } from "./schema";

export const richTextEditorClasses = {
  toolbar: "bg-muted/30 flex flex-wrap items-center gap-1 border-b p-2",
  linkForm: "flex flex-wrap items-end gap-2 border-b p-3",
  linkField: "grid min-w-0 flex-1 gap-1 text-xs",
  linkError: "text-destructive w-full text-xs",
  editorError: "text-destructive px-4 pb-3 text-xs",
} as const;

export const resolveRichTextEditorClasses = (
  overrides?: RichTextEditorClassesOverrides,
) => ({
  ...richTextEditorClasses,
  ...overrides,
});
