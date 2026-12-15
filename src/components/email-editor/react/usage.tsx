import { useState, type ReactNode } from "react";
import {
  EmailEditor,
  type EmailEditorProps,
} from "@krak-stack/registry/email-editor/react";

export const LegacyEmailEditor = ({
  initialDocument,
  variables,
  renderPreview,
}: {
  initialDocument: EmailEditorProps["value"];
  variables: NonNullable<EmailEditorProps["variables"]>;
  renderPreview: (document: EmailEditorProps["value"]) => ReactNode;
}) => {
  const [document, setDocument] = useState(initialDocument);

  return (
    <EmailEditor
      value={document}
      onChange={setDocument}
      variables={variables}
      requiredVariables={["code"]}
      preview={renderPreview(document)}
    />
  );
};
