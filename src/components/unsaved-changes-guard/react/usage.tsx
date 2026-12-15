import { UnsavedChangesGuard } from "@krak-stack/registry/unsaved-changes-guard/react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

// Render inside a TanStack Router editing route.
export const ProjectEditor = ({ savedName }: { savedName: string }) => {
  const [draft, setDraft] = useState(savedName);

  return (
    <>
      <UnsavedChangesGuard dirty={draft !== savedName} />
      <label>
        Project name
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      </label>
      <Link to="/">Leave editor</Link>
    </>
  );
};
