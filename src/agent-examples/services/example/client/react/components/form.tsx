import { useAtomSet } from "@effect/atom-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAppForm } from "@/components/ui/form";
import * as m from "@/paraglide/messages";
import { createExampleAtom, examplesKey, updateExampleAtom } from "../atom";
import {
  CreateExampleStandard,
  type CreateExamplePayload,
  type Example,
} from "../../../schema";

type Props = {
  readonly scopeKey: string;
  readonly example?: Example | undefined;
  readonly open?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void) | undefined;
  readonly trigger?: ReactNode | undefined;
};

export function ExampleDialog({
  scopeKey,
  example,
  open,
  onOpenChange,
  trigger,
}: Props) {
  const createExample = useAtomSet(createExampleAtom, { mode: "promise" });
  const updateExample = useAtomSet(updateExampleAtom, { mode: "promise" });
  const [error, setError] = useState("");
  const isEditing = Boolean(example);
  const defaultValues: CreateExamplePayload = example?.description
    ? { name: example.name, description: example.description }
    : { name: example?.name ?? "" };

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: CreateExampleStandard },
    onSubmit: async ({ value }) => {
      setError("");
      try {
        const name = value.name.trim();
        if (!name) {
          setError(m.agent_example_name_required());
          return;
        }
        const payload = {
          name,
          description: value.description?.trim() || undefined,
        };

        if (example) {
          await updateExample({
            params: { id: example.id },
            payload: { ...payload, description: payload.description ?? null },
            reactivityKeys: examplesKey(scopeKey),
          });
        } else {
          await createExample({
            payload,
            reactivityKeys: examplesKey(scopeKey),
          });
        }

        form.reset();
        onOpenChange?.(false);
      } catch {
        setError(m.agent_example_save_failed());
      }
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogTrigger render={<Button>{trigger}</Button>} /> : null}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? m.agent_example_edit() : m.agent_example_create()}
          </DialogTitle>
        </DialogHeader>
        <form.AppForm>
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              void form.handleSubmit();
            }}
          >
            <form.AppField name="name">
              {(field) => (
                <field.TextField label={m.agent_example_name()} autoFocus />
              )}
            </form.AppField>
            <form.AppField name="description">
              {(field) => (
                <field.TextAreaField label={m.agent_example_description()} />
              )}
            </form.AppField>
            {error ? (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            ) : null}
            <DialogFooter>
              <form.SubmitButton />
            </DialogFooter>
          </form>
        </form.AppForm>
      </DialogContent>
    </Dialog>
  );
}
