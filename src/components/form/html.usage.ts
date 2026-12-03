import { Effect, Redacted, Schema } from "effect";
import { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Form, SubmitForm } from "@krak-stack/registry/form/html";

const Profile = Schema.Struct({
  name: Schema.NonEmptyString,
  description: Schema.optional(Schema.String),
});

export const profileForm = (
  save: (value: typeof Profile.Type) => Promise<void>,
) => {
  const ProfileForm = Form.pipe(
    Component.provide(
      SubmitForm.layerFromSchema(
        Schema.toStandardSchemaV1(Profile),
        (value: typeof Profile.Type) => Effect.tryPromise(() => save(value)),
      ),
    ),
  );

  return <Msg>(h: Html.H<Msg>) =>
    ProfileForm(h, {
      props: {
        groups: [
          {
            fields: [
              { kind: "text", name: "name", label: "Name", autoFocus: true },
              {
                kind: "textarea",
                name: "description",
                label: "Description",
                optional: true,
              },
            ],
          },
        ],
        defaultValues: Redacted.make({ name: "" }),
        protectBeforeUnload: true,
      },
    });
};
