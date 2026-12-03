import { Effect, Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import {
  AsyncActionButton,
  RunAsyncAction,
} from "@krak-stack/registry/async-action-button/html";

export const saveButton = (save: () => Effect.Effect<void, unknown>) => {
  const Save = AsyncActionButton.pipe(
    Component.provide(RunAsyncAction.layerFromEffect(save)),
  );

  return Html.component({
    name: "SaveButton",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: () => null,
    view: (h) => Save(h, { props: { label: "Save changes" } }),
  });
};
