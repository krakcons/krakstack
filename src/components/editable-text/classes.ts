import type { EditableTextClassesOverrides } from "./schema";

export const editableTextClasses = {
  form: "grid gap-3",
  actions: "flex flex-wrap items-start gap-2",
  pendingIcon: "motion-safe:animate-spin",
  error: "text-destructive text-sm",
  editTrigger: "h-auto max-w-full text-left whitespace-normal",
  value: "break-all",
} as const;

export const resolveEditableTextClasses = (
  overrides?: EditableTextClassesOverrides,
) => ({
  ...editableTextClasses,
  ...overrides,
});
