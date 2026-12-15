import { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import { SendSupport, SupportDialog } from "@krak-stack/registry/support/html";

export const makeSupportExample = (
  sendSupportRequest: Parameters<typeof SendSupport.layerFromSubmit>[0],
) => {
  const Dialog = SupportDialog.pipe(
    Component.provide(SendSupport.layerFromSubmit(sendSupportRequest)),
  );

  return <Msg>(h: Html.H<Msg>) => Dialog(h, {});
};
