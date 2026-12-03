import { Effect, Schema, Stream } from "effect";
import { Mount, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { EditingLocaleSwitcher } from "@/components/editing-locale-switcher/html";
import {
  EmailDocument,
  EmailRenderResult,
  EmailRenderInput,
} from "@/lib/email-document/schema";
import { interpolateEmailText } from "@/lib/email-document/model";
import { previewEmailDocument } from "@/lib/email-editor-preview";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { EmailEditor } from "./html";
import { emailExampleDocument, emailExampleVariables } from "./index.preview";

const Locale = Schema.Literals(["en", "fr"]);
const Result = Schema.Struct({
  ...EmailRenderResult.fields,
  preheader: Schema.String,
});
const Message = UiSchema.TaggedEnum({
  Locale: { locale: Locale },
  Changed: { value: EmailDocument },
  Busy: {},
  Result: { preview: Schema.NullOr(Result) },
}).annotate({ identifier: "EmailEditorPreviewMessage" });

const Delivery = Mount.makeStream(
  "EmailEditorPreview.delivery",
  { args: { input: EmailRenderInput } },
  (_node: HTMLDivElement, initial, changes) =>
    Stream.switchMap(
      Stream.concat(Stream.make(initial), changes),
      ({ input }) =>
        Stream.concat(
          Stream.make(Message.Busy()),
          Stream.fromEffect(
            Effect.sleep("250 millis").pipe(
              Effect.andThen(
                Effect.tryPromise(() => previewEmailDocument({ data: input })),
              ),
              Effect.match({
                onSuccess: (result) =>
                  Message.Result({
                    preview: {
                      ...result,
                      preheader: interpolateEmailText(
                        input.document.preview,
                        input.values,
                      ),
                    },
                  }),
                onFailure: () => Message.Result({ preview: null }),
              }),
            ),
          ),
        ),
    ),
);

export const Preview = Html.component({
  name: "EmailEditorPreview",
  model: Schema.Struct({
    locale: Locale,
    documents: Schema.Struct({ en: EmailDocument, fr: EmailDocument }),
    busy: Schema.Boolean,
    failed: Schema.Boolean,
    preview: Schema.NullOr(Result),
  }).annotate({ identifier: "EmailEditorPreviewModel" }),
  message: Message,
}).make({
  init: () => ({
    locale: getLocale() === "fr" ? "fr" : "en",
    documents: {
      en: emailExampleDocument("en"),
      fr: emailExampleDocument("fr"),
    },
    busy: true,
    failed: false,
    preview: null,
  }),
  update: {
    Locale: ($, { locale }) => $.evolve({ locale }),
    Changed: ($, { value }) =>
      $.evolve({
        documents: { ...$.model.documents, [$.model.locale]: value },
      }),
    Busy: ($) => $.evolve({ busy: true }),
    Result: ($, { preview }) =>
      $.evolve({
        preview: preview ?? $.model.preview,
        busy: false,
        failed: !preview,
      }),
  },
  view: (h, model) => {
    const { locale, preview, busy, failed } = model;
    const value = model.documents[locale];
    const variables = emailExampleVariables(locale);
    const requiredVariables = ["code"];
    const input = {
      document: value,
      variables,
      requiredVariables,
      values: Object.fromEntries(
        variables.map(({ key, sample }) => [key, sample]),
      ),
    };
    const term = (label: string, value: string) =>
      h.div.children(
        h.dt.class("text-muted-foreground text-xs").children(label),
        h.dd.class("break-words").children(value),
      );
    return h.div.class("space-y-4").children(
      h.p
        .attr("role", "note")
        .class(
          "rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm",
        )
        .children(m.email_editor_deprecated()),
      EditingLocaleSwitcher(h, {
        props: {
          value: locale,
          locales: ["en", "fr"],
          messages: {
            en: {
              label: m.email_editor_demo_locale(),
              en: "English",
              fr: "Français",
            },
            fr: {
              label: m.email_editor_demo_locale(),
              en: "English",
              fr: "Français",
            },
          },
        },
        onEmit: ({ value }) =>
          Schema.is(Locale)(value)
            ? Message.Locale({ locale: value })
            : undefined,
      }),
      h.div.onMount(Delivery({ input }).pipe(Mount.map((message) => message))),
      EmailEditor(h, {
        key: locale,
        props: { value, variables, requiredVariables, locale },
        onEmit: { Changed: Message.Changed },
        slots: {
          preview: h.div
            .class("space-y-3")
            .attr("aria-busy", busy ? "true" : "false")
            .children(
              busy &&
                h.p
                  .attr("role", "status")
                  .class("text-muted-foreground text-xs")
                  .children(m.email_editor_demo_preview_loading()),
              failed &&
                h.p
                  .attr("role", "alert")
                  .class("text-destructive text-xs")
                  .children(m.email_editor_demo_preview_error()),
              preview &&
                h.dl
                  .class("bg-muted/30 space-y-3 rounded-lg border p-3 text-sm")
                  .children(
                    term(m.email_editor_demo_subject_label(), preview.subject),
                    term(
                      m.email_editor_demo_preheader_label(),
                      preview.preheader,
                    ),
                  ),
              preview &&
                h.iframe
                  .class("h-[640px] w-full rounded-xl border bg-white")
                  .attrs({
                    title: m.email_editor_demo_delivery(),
                    sandbox: "",
                    referrerpolicy: "no-referrer",
                    srcdoc: preview.html,
                  }),
              preview &&
                h.section
                  .class("rounded-lg border p-3")
                  .children(
                    h.h3
                      .class("text-xs font-medium")
                      .children(m.email_editor_demo_text()),
                    h.pre
                      .class("mt-3 overflow-auto text-xs whitespace-pre-wrap")
                      .children(preview.text),
                  ),
            ),
        },
      }),
      h.p
        .class("text-muted-foreground text-xs")
        .children(m.email_editor_demo_help()),
    );
  },
});
