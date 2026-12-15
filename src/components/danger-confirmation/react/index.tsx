"use client";

import { Component } from "effect/ui";
import { useEffect, useId, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { React } from "@/lib/effect-ui-adapter/react";
import { resolveDangerConfirmationClasses } from "../classes";
import {
  DangerConfirmationMessage as Message,
  DangerConfirmationModel,
  getDangerConfirmationMessages,
  matchesConfirmation,
  RunConfirmation,
} from "../index";
import type { DangerConfirmationSharedProps } from "../schema";

export type { DangerConfirmationMessages } from "../index";
export type DangerConfirmationProps = DangerConfirmationSharedProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description: ReactNode;
  onConfirm: () => Promise<void>;
};

const bindConfirmation = (confirm: DangerConfirmationProps["onConfirm"]) =>
  DangerConfirmationModel.pipe(
    Component.provide(RunConfirmation.layerFromConfirm(confirm)),
  );

/** Confirmation is a UI safeguard, never an authorization boundary. */
export const DangerConfirmation = (props: DangerConfirmationProps) => {
  const dangerConfirmationClasses = resolveDangerConfirmationClasses(
    props.classes,
  );
  const { open, onOpenChange, onConfirm, title, description, confirmation } =
    props;
  const copy = getDangerConfirmationMessages(
    useKrakstackLocale(props.locale),
    props.messages,
  );
  const id = useId();
  const component = React.useCommandBinding(onConfirm, bindConfirmation);
  const { model, send } = React.useView(component, {
    initiallyOpen: open,
    ...(confirmation !== undefined ? { confirmation } : {}),
  });
  const { status, text } = model;
  const pending = status === "pending";
  useEffect(() => {
    if (status === "succeeded") onOpenChange(false);
    if (open && !model.open) send(Message.Opened());
    if (!open && (model.open || status === "succeeded"))
      send(Message.Dismissed());
  }, [model.open, onOpenChange, open, send, status]);

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next, event) => {
        if (!next && pending) {
          event.cancel();
          return;
        }
        onOpenChange(next);
      }}
    >
      <AlertDialogContent
        data-component="danger-confirmation"
        className={props.className}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {confirmation !== undefined ? (
          <div className={dangerConfirmationClasses.confirmationField}>
            <Label htmlFor={id}>{copy.typeToConfirm}</Label>
            <code id={`${id}-phrase`} className="text-sm break-all">
              {confirmation}
            </code>
            <Input
              id={id}
              aria-describedby={`${id}-phrase`}
              value={text}
              onChange={(event) =>
                send(Message.Edited({ text: event.target.value }))
              }
              disabled={pending}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel type="button" disabled={pending}>
            {copy.cancel}
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={pending || !matchesConfirmation(confirmation, text)}
            aria-busy={pending}
            onClick={() => send(Message.Confirmed())}
          >
            {pending ? copy.pending : copy.confirm}
          </Button>
        </AlertDialogFooter>
        {status === "failed" && (
          <p role="status" className="text-destructive text-sm">
            {copy.error}
          </p>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
};
