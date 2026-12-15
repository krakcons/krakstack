import { EditableText } from "@krak-stack/registry/editable-text/react";
import { useState } from "react";

export const ProjectName = ({
  initialName,
  updateProject,
}: {
  initialName: string;
  updateProject: (name: string) => Promise<void>;
}) => {
  const [name, setName] = useState(initialName);

  return (
    <EditableText
      value={name}
      label="Project name"
      onSave={async (next) => {
        await updateProject(next);
        setName(next);
      }}
    />
  );
};
