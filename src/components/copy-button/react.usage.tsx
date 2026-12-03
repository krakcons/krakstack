import { CopyButton } from "@krak-stack/registry/copy-button/react";

export const CopyDevCommand = () => (
  <CopyButton
    value="bun run dev"
    valueDescription="development command"
    copyVariant="large"
    variant="secondary"
  />
);
