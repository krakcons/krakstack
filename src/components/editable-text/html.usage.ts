import { Redacted, type Effect } from "effect";
import { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import {
  EditableText,
  SaveEditableText,
} from "@krak-stack/registry/editable-text/html";

export const withProjectName = (
  save: (value: string) => Effect.Effect<void, unknown>,
) => {
  const Editor = EditableText.pipe(
    Component.provide(SaveEditableText.layerFromEffect(save)),
  );
  return <Msg>(h: Html.H<Msg>, value: string, saved: (value: string) => Msg) =>
    Editor(h, {
      props: { value, label: "Project name", maxLength: 80 },
      onEmit: (event) => saved(Redacted.value(event.value)),
    });
};
