import { useAtomRefresh, useAtomSet, useAtomValue } from "@effect/atom-react";
import { AsyncResult } from "effect/reactivity";
import { Pencil, Power, Trash2 } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  type DataTableColDef,
  type DataTableRowAction,
} from "@/components/ui/data-table";

import * as m from "@/paraglide/messages";
import {
  allExamplesAtom,
  deleteExampleAtom,
  examplesKey,
  updateExampleAtom,
} from "../atom";
import type { Example } from "../../../schema";
import { ExampleDialog } from "./form";

export const ExampleTable = ({ scopeKey }: { readonly scopeKey: string }) => (
  <ScopedExampleTable key={scopeKey} scopeKey={scopeKey} />
);

const ScopedExampleTable = ({ scopeKey }: { readonly scopeKey: string }) => {
  const query = allExamplesAtom(scopeKey);
  const result = useAtomValue(query);
  const retry = useAtomRefresh(query);
  const updateExample = useAtomSet(updateExampleAtom, { mode: "promiseExit" });
  const deleteExample = useAtomSet(deleteExampleAtom, { mode: "promiseExit" });
  const [editing, setEditing] = useState<Example | null>(null);
  const [creating, setCreating] = useState(false);
  const [actionFailed, setActionFailed] = useState(false);

  const columns: DataTableColDef<Example>[] = [
    {
      field: "name",
      headerName: m.agent_example_name(),
    },
    {
      field: "active",
      headerName: m.agent_example_status(),
      cellRenderer: ({ data }) => (
        <Badge variant={data.active ? "default" : "secondary"}>
          {data.active ? m.agent_example_active() : m.agent_example_inactive()}
        </Badge>
      ),
    },
  ];

  const rowActions: DataTableRowAction<Example>[] = [
    { name: m.agent_example_edit(), icon: <Pencil />, onClick: setEditing },
    {
      name: m.agent_example_toggle(),
      icon: <Power />,
      onClick: async (example) => {
        const exit = await updateExample({
          params: { id: example.id },
          payload: { active: !example.active },
          reactivityKeys: examplesKey(scopeKey),
        });
        setActionFailed(exit._tag === "Failure");
      },
    },
    {
      name: m.agent_example_delete(),
      icon: <Trash2 />,
      variant: "destructive",
      onClick: async (example) => {
        const exit = await deleteExample({
          params: { id: example.id },
          reactivityKeys: examplesKey(scopeKey),
        });
        setActionFailed(exit._tag === "Failure");
      },
    },
  ];

  return (
    <>
      {AsyncResult.isInitial(result) && (
        <p role="status">{m.agent_example_loading()}</p>
      )}
      {AsyncResult.isFailure(result) && (
        <div>
          <p role="alert">{m.agent_example_load_failed()}</p>
          <Button onClick={retry}>{m.agent_example_retry()}</Button>
        </div>
      )}
      {actionFailed && <p role="alert">{m.agent_example_action_failed()}</p>}
      {AsyncResult.isSuccess(result) && (
        <DataTable
          columnDefs={columns}
          features={{ rowActions: { items: rowActions } }}
          getRowId={(example) => example.id}
          onRowClicked={setEditing}
          rowData={Array.from(result.value)}
        />
      )}
      <ExampleDialog
        scopeKey={scopeKey}
        open={creating}
        onOpenChange={setCreating}
        trigger={m.agent_example_create()}
      />
      {editing ? (
        <ExampleDialog
          scopeKey={scopeKey}
          example={editing}
          open
          onOpenChange={(open) => !open && setEditing(null)}
        />
      ) : null}
    </>
  );
};
