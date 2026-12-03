import { Effect, Redacted, Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { EffectForm, layerFromEffectSchema } from "./html";

const options = [
  { label: "Forms", value: "forms" },
  { label: "Tables", value: "tables" },
  { label: "Localization", value: "localization" },
  { label: "Registry", value: "registry" },
];
const Example = Schema.Struct({
  name: Schema.NonEmptyString,
  description: Schema.String,
  plan: Schema.String,
  interests: Schema.Array(Schema.String),
  searchableInterests: Schema.Array(Schema.String),
  metadata: Schema.Record(Schema.String, Schema.String),
  notifications: Schema.Boolean,
  image: Schema.Union([Schema.String, Schema.File, Schema.Null]),
  attachment: Schema.UndefinedOr(Schema.File),
});
const Profile = EffectForm.pipe(
  Component.provide(
    layerFromEffectSchema(Example, () => Effect.sleep("350 millis")),
  ),
);

export const Preview = Html.component({
  name: "EffectFormFieldsPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.section.class("grid gap-4 rounded-xl border p-4").children(
      h.h3.class("font-medium").children("Effect Form Fields"),
      h.p
        .class("text-muted-foreground text-sm")
        .children(
          "Schema-backed fields with Effect UI submission and validation state.",
        ),
      Profile(h, {
        props: {
          locale: getLocale(),
          messages: {
            en: { submit: "Submit preview" },
            fr: { submit: "Soumettre l’aperçu" },
          },
          defaultValues: Redacted.make({
            name: "Ada Lovelace",
            description: "A schema-backed Effect Form preview.",
            plan: "registry",
            interests: ["forms", "tables"],
            searchableInterests: ["localization"],
            metadata: { source: "docs" },
            notifications: true,
            image: "/logo192.png",
          }),
          groups: [
            {
              legend: "Profile",
              description: "Text, selection, and boolean field adapters.",
              fields: [
                {
                  kind: "text",
                  name: "name",
                  label: "Name",
                  placeholder: "Ada Lovelace",
                },
                {
                  kind: "textarea",
                  name: "description",
                  label: "Description",
                  placeholder: "Describe the workflow",
                  rows: 3,
                },
                {
                  kind: "select",
                  name: "plan",
                  label: "Primary area",
                  options,
                },
                {
                  kind: "multiSelect",
                  name: "interests",
                  label: "Interests",
                  options,
                },
                {
                  kind: "multiSelect",
                  name: "searchableInterests",
                  label: "Searchable interests",
                  options,
                  searchPlaceholder: "Search interests",
                  emptyLabel: "No interests found.",
                },
                {
                  kind: "checkbox",
                  name: "notifications",
                  label: "Send update notifications",
                },
              ],
            },
            {
              legend: "Additional Data",
              description: "Structured metadata and native file values.",
              fields: [
                { kind: "keyValue", name: "metadata", label: "Metadata" },
                {
                  kind: "file",
                  name: "attachment",
                  label: "Attachment",
                  accept: ".pdf,.txt",
                  optional: true,
                },
                {
                  kind: "image",
                  name: "image",
                  label: m.effect_form_preview_image_label(),
                  size: {
                    width: 96,
                    height: 96,
                    suggestedWidth: 512,
                    suggestedHeight: 512,
                  },
                },
              ],
            },
          ],
        },
      }),
    ),
});
