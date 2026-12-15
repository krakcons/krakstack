import { CopyButton } from "@/components/copy-button/react";
import { providerPreview } from "../index.preview";
import { KrakstackProvider } from "./.";

export const Preview = () => (
  <KrakstackProvider {...providerPreview.props}>
    <CopyButton {...providerPreview.copyButton} />
  </KrakstackProvider>
);
