import { lazy, type ReactNode } from "react";
import type { DocsItemExamples } from "@/services/docs/schema";
import { PlatformPreview } from "@/services/docs/components/react/platform-preview";
import { ReactPreviewDevTools } from "./react-preview-devtools";
import { RegistryReactProviders } from "./react-providers";
import {
  getPlatformPreview,
  registryReactPreviewLoaders,
} from "./platform-preview";

const reactPreviews = new Map(
  Object.entries(registryReactPreviewLoaders).map(([path, load]) => {
    const Preview = lazy(() =>
      load().then((component) => ({ default: component })),
    );
    return [load, <Preview key={path} />];
  }),
);

export const RegistryReactPreview = ({
  locale,
  examples,
}: {
  locale: "en" | "fr";
  examples: typeof DocsItemExamples.Type;
}) => {
  const load = getPlatformPreview(examples)?.react;
  const preview = load && reactPreviews.get(load);
  if (!preview) return null;
  return <RegistryReactPreviewContent locale={locale} preview={preview} />;
};

export const RegistryReactPreviewContent = ({
  locale,
  preview,
}: {
  locale: "en" | "fr";
  preview: ReactNode;
}) => (
  <RegistryReactProviders locale={locale}>
    <PlatformPreview platform="react">
      {import.meta.env.DEV ? (
        <ReactPreviewDevTools>{preview}</ReactPreviewDevTools>
      ) : (
        preview
      )}
    </PlatformPreview>
  </RegistryReactProviders>
);
