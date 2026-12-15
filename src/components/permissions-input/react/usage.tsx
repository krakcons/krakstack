import { useState } from "react";
import { PermissionsInput } from "@krak-stack/registry/permissions-input/react";

export const DocumentPermissions = () => {
  const [selected, setSelected] = useState<Readonly<Record<string, boolean>>>(
    {},
  );

  return (
    <PermissionsInput
      title="Permissions"
      selectAllLabel="Select all"
      clearAllLabel="Clear all"
      groups={[
        {
          id: "documents",
          label: "Documents",
          options: [{ id: "read", label: "Read documents" }],
        },
      ]}
      selected={selected}
      onChange={({ ids, checked }) =>
        setSelected((current) => ({
          ...current,
          ...Object.fromEntries(ids.map((id) => [id, checked])),
        }))
      }
    />
  );
};
