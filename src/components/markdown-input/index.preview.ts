import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import type { MarkdownInputFeatures } from "./schema";

export const markdownInputLayouts = {
  standard: { selectionToolbar: false },
  compact: { toolbar: false },
} satisfies Record<"standard" | "compact", MarkdownInputFeatures>;

export const markdownInputExample = () => ({
  locale: getLocale(),
  value: m.markdown_editor_demo_document(),
  label: m.markdown_editor_demo_label(),
  reset: m.markdown_editor_demo_reset(),
  source: m.markdown_editor_demo_source(),
  preview: m.markdown_editor_demo_preview(),
  layout: m.markdown_editor_demo_mode(),
  layouts: [
    { value: "standard", label: m.markdown_editor_demo_standard() },
    { value: "compact", label: m.markdown_editor_demo_compact() },
  ] as const,
  variables: [
    { key: "first_name", label: m.markdown_editor_demo_first_name() },
  ],
});
