import { CopyValue } from "@krak-stack/registry/copy-value/react";
import { Mail } from "lucide-react";

export const WorkspaceValues = ({ apiKey }: { apiKey: string }) => (
  <>
    <CopyValue
      value="support@example.com"
      label="Contact email"
      showLabel
      icon={Mail}
    />
    <CopyValue value={apiKey} label="API key" secret autoHideDelay={5000} />
  </>
);
