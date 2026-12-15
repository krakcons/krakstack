import { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import {
  DangerConfirmation,
  RunConfirmation,
} from "@krak-stack/registry/danger-confirmation/html";

export const makeConfirmationExample = (
  deleteWorkspace: () => Promise<void>,
) => {
  const Confirmation = DangerConfirmation.pipe(
    Component.provide(RunConfirmation.layerFromConfirm(deleteWorkspace)),
  );

  return <Msg>(
    h: Html.H<Msg>,
    title: string,
    description: string,
    triggerLabel: string,
    workspaceName: string,
  ) =>
    Confirmation(h, {
      props: { title, description, triggerLabel, confirmation: workspaceName },
    });
};
