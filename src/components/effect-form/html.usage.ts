import { Effect, Redacted, Schema } from "effect";
import { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import {
  EffectForm,
  layerFromEffectSchema,
} from "@krak-stack/registry/effect-form/html";

const Profile = Schema.Struct({
  name: Schema.NonEmptyString,
  notifications: Schema.Boolean,
});

export const profileForm = (
  save: (value: typeof Profile.Type) => Effect.Effect<void, unknown>,
) => {
  const ProfileForm = EffectForm.pipe(
    Component.provide(layerFromEffectSchema(Profile, save)),
  );

  return <Msg>(h: Html.H<Msg>) =>
    ProfileForm(h, {
      props: {
        groups: [
          {
            legend: "Profile",
            fields: [
              { kind: "text", name: "name", label: "Name" },
              {
                kind: "checkbox",
                name: "notifications",
                label: "Send notifications",
              },
            ],
          },
        ],
        defaultValues: Redacted.make({ name: "Ada", notifications: false }),
        protectBeforeUnload: true,
        showReset: true,
      },
    });
};
