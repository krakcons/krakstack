"use client";

import { Effect, Redacted } from "effect";
import { Component, View } from "effect/ui";
import { LoaderCircle, Pencil, RotateCcw } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { useModel } from "@/lib/effect-ui-adapter/use-model";
import {
  canSaveEditableText,
  editableTextBehaviours,
  editableTextMessages,
  editableTextOptions,
  EditableTextMessage as Message,
  SaveEditableText,
} from "./index";
import type { EditableTextSharedProps } from "./schema";

export type { EditableTextMessages } from "./schema";
export type EditableTextProps = EditableTextSharedProps & {
  onSave: (value: string) => Promise<void>;
};

const EditableTextModel = Component.define(editableTextOptions).make({
  ...editableTextBehaviours,
  view: () => View.text(""),
});

export const EditableText = ({ onSave, ...props }: EditableTextProps) => {
  const copy = editableTextMessages(
    useKrakstackLocale(props.locale),
    props.messages,
  );
  const callback = useRef(onSave);
  useLayoutEffect(() => {
    callback.current = onSave;
  }, [onSave]);
  const [component] = useState(() =>
    EditableTextModel.pipe(
      Component.provide(
        SaveEditableText.layerFromEffect((value) =>
          Effect.tryPromise(() => callback.current(value)),
        ),
      ),
    ),
  );
  const { model, send } = useModel(component, props);
  const editing = model.status !== "idle";
  const pending = model.status === "pending";
  const failed = model.status === "error";
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const wasEditing = useRef(false);
  const id = useId();
  useEffect(() => {
    if (editing) {
      input.current?.focus();
      input.current?.select();
    } else if (wasEditing.current) trigger.current?.focus();
    wasEditing.current = editing;
  }, [editing]);
  return (
    <div
      data-slot="editable-text"
      data-state={editing ? "editing" : "idle"}
      className={props.className}
    >
      {editing ? (
        <div
          data-slot="editable-text-editor"
          className="grid gap-3"
          onKeyDown={(event) => {
            if (
              event.nativeEvent.isComposing ||
              pending ||
              event.key !== "Escape"
            )
              return;
            event.preventDefault();
            event.stopPropagation();
            send(Message.Cancelled());
          }}
        >
          <Label htmlFor={id}>{props.label}</Label>
          <Input
            data-component="editable-text-input"
            ref={input}
            id={id}
            value={Redacted.value(model.draft)}
            maxLength={props.maxLength}
            disabled={props.disabled || pending}
            onChange={(event) =>
              send(Message.Edited({ draft: Redacted.make(event.target.value) }))
            }
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing)
                return;
              event.preventDefault();
              send(Message.Saved());
            }}
          />
          <div className="flex flex-wrap items-start gap-2">
            <Button
              data-component="editable-text-save"
              type="button"
              disabled={!canSaveEditableText(model, props)}
              aria-busy={pending}
              onClick={() => send(Message.Saved())}
            >
              {pending ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="motion-safe:animate-spin"
                />
              ) : failed ? (
                <RotateCcw aria-hidden="true" />
              ) : null}
              {pending ? copy.pending : copy.save}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => send(Message.Cancelled())}
            >
              {copy.cancel}
            </Button>
          </div>
          <span
            data-slot="async-action-feedback"
            role="status"
            className={failed ? "text-destructive text-sm" : "sr-only"}
          >
            {failed ? copy.error : pending ? copy.pending : ""}
          </span>
        </div>
      ) : (
        <Button
          data-component="editable-text-trigger"
          ref={trigger}
          type="button"
          variant="ghost"
          disabled={props.disabled}
          aria-label={`${copy.edit} ${props.label}`}
          className="h-auto max-w-full text-left whitespace-normal"
          onClick={() => send(Message.Opened())}
        >
          <span className="break-all">{props.value || copy.empty}</span>
          <Pencil aria-hidden="true" />
        </Button>
      )}
    </div>
  );
};
