import { Effect, Redacted, Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { Form, SubmitForm } from "./html";

const interests = [
  { label: "Forms", value: "forms" },
  { label: "Tables", value: "tables" },
  { label: "Localization", value: "localization" },
  { label: "Registry", value: "registry" },
];
const plans = [
  { label: "Starter", value: "starter" },
  { label: "Growth", value: "growth" },
  { label: "Enterprise", value: "enterprise" },
];
const Lead = Schema.Struct({
  name: Schema.NonEmptyString,
  email: Schema.NonEmptyString,
  plan: Schema.String,
  interests: Schema.Array(Schema.String),
  searchableInterest: Schema.String,
  notes: Schema.String,
  metadata: Schema.Record(Schema.String, Schema.String),
  acceptedTerms: Schema.Boolean,
  attachment: Schema.UndefinedOr(Schema.File),
  heroImage: Schema.NullOr(Schema.File),
});
const LeadForm = Form.pipe(
  Component.provide(
    SubmitForm.layerFromSchema(Schema.toStandardSchemaV1(Lead), () =>
      Effect.sleep("350 millis"),
    ),
  ),
);

export const Preview = Html.component({
  name: "LeadFormPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.section.class("grid gap-4 rounded-xl border p-4").children(
      h.h3.class("font-medium").children("Lead Capture"),
      LeadForm(h, {
        props: {
          locale: getLocale(),
          messages: {
            en: { reset: "Reset demo" },
            fr: { reset: "Réinitialiser la démo" },
          },
          showReset: true,
          protectBeforeUnload: true,
          defaultValues: Redacted.make({
            name: "Ada Lovelace",
            email: "ada@example.com",
            plan: "growth",
            interests: ["forms", "tables"],
            searchableInterest: "registry",
            notes:
              "Show me a workflow with reusable fields and guarded navigation.",
            metadata: { source: "docs", priority: "high" },
            acceptedTerms: true,
            heroImage: null,
          }),
          groups: [
            {
              legend: "Profile",
              description:
                "Core contact details with text, select, and multi-select fields.",
              fields: [
                {
                  kind: "text",
                  name: "name",
                  label: "Name",
                  placeholder: "Ada Lovelace",
                },
                {
                  kind: "text",
                  name: "email",
                  label: "Email",
                  type: "email",
                  placeholder: "ada@example.com",
                  description: "Used only for this demonstration.",
                },
                { kind: "select", name: "plan", label: "Plan", options: plans },
                {
                  kind: "multiSelect",
                  name: "interests",
                  label: "Interests",
                  options: interests,
                },
                {
                  kind: "select",
                  name: "searchableInterest",
                  label: "Primary interest",
                  options: interests,
                  searchPlaceholder: "Search interests",
                  emptyLabel: "No interests found.",
                },
              ],
            },
            {
              legend: "Details",
              description:
                "Compound fields can be composed in the same wrapper.",
              fields: [
                {
                  kind: "textarea",
                  name: "notes",
                  label: "Notes",
                  placeholder: "What should the team know?",
                  rows: 4,
                },
                {
                  kind: "keyValue",
                  name: "metadata",
                  label: "Metadata",
                  description: "Add, edit, or remove arbitrary metadata pairs.",
                },
                {
                  kind: "file",
                  name: "attachment",
                  label: "Attachment",
                  accept: ".pdf,.txt",
                },
                {
                  kind: "image",
                  name: "heroImage",
                  label: "Preview image",
                  size: {
                    width: 192,
                    height: 108,
                    suggestedWidth: 1280,
                    suggestedHeight: 720,
                  },
                },
                {
                  kind: "checkbox",
                  name: "acceptedTerms",
                  label: "I agree to be contacted about this request",
                },
              ],
            },
          ],
        },
      }),
    ),
});
