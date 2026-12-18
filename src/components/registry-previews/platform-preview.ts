import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { ComponentType } from "react";
import type { DocsItemExamples } from "@/services/docs/schema";

type HtmlPreviewModule = {
  Preview: Component.Members<
    string,
    {},
    null,
    never,
    never,
    never,
    Html.Elements
  >;
};

export const registryReactPreviewLoaders = import.meta.glob<ComponentType>(
  [
    "/src/components/*/react/preview.tsx",
    "/src/lib/*/*/react/preview.tsx",
    "/src/services/docs/components/react/preview.tsx",
    "/src/services/*/client/components/*/react/preview.tsx",
    "/packages/*/src/components/*/react/preview.tsx",
  ],
  { import: "Preview" },
);
const htmlPreviews: Partial<Record<string, () => Promise<HtmlPreviewModule>>> =
  import.meta.glob<HtmlPreviewModule>([
    "/src/components/*/html/preview.ts",
    "/src/lib/*/*/html/preview.ts",
    "/src/services/docs/components/html/preview.ts",
    "/src/services/*/client/components/*/html/preview.ts",
    "/packages/*/src/components/*/html/preview.ts",
  ]);

export const getPlatformPreview = (
  examples: typeof DocsItemExamples.Type | undefined,
) => {
  const previewPath = (platform: string) =>
    examples?.platforms.find(({ value }) => value === platform)?.previewFile;
  const reactPath = previewPath("react");
  const htmlPath = previewPath("html");
  const react = reactPath
    ? registryReactPreviewLoaders[`/${reactPath}`]
    : undefined;
  const html = htmlPath ? htmlPreviews[`/${htmlPath}`] : undefined;
  return react || html ? { react, html } : undefined;
};

export const selectPreviewPlatform = (
  previews: ReturnType<typeof getPlatformPreview>,
  preferred: "react" | "html",
) => {
  if (previews?.[preferred]) return preferred;
  if (previews?.html) return "html";
  if (previews?.react) return "react";
};
