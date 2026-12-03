import { Effect, Redacted, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale, localizeHref } from "@/paraglide/runtime";
import {
  getSupportFormMessages,
  SendSupport,
  SupportDialog,
} from "@/components/support/html";
import { getSupportPreviewProps } from "@/components/support/index.preview";
import { makeErrorComponent } from "./html";

const Message = UiSchema.TaggedEnum({ Retry: {} });
const Reload = Command.make("ErrorPreview/Reload", {}, () =>
  Effect.sync(() => {
    window.location.reload();
    return Component.noop;
  }),
);
const PreviewError = makeErrorComponent((h, report) => {
  const { onSubmit, messages, supportEmail } = getSupportPreviewProps();
  const locale = getLocale();
  const Feedback = SupportDialog.pipe(
    Component.provide(SendSupport.layerFromSubmit(onSubmit)),
  );
  return Feedback(h, {
    props: {
      supportEmail,
      errorDetails: Redacted.make(report),
      messages: getSupportFormMessages(locale, {
        [locale]: {
          ...messages?.[locale],
          title: m.support_feedback(),
          success: m.support_preview_success(),
        },
      }),
    },
  });
});
export const Preview = Html.component({
  name: "ErrorComponentPreview",
  model: Schema.Null,
  message: Message,
}).make({
  init: () => null,
  update: { Retry: ($) => $.run(Reload.make({})) },
  view: (h) =>
    h.section.class("grid gap-2 rounded-lg border p-6").children(
      h.h3.class("font-semibold").children(m.error_preview_title()),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.error_preview_description()),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.support_preview_local_only()),
      PreviewError(h, {
        props: {
          error: { name: "Error", message: m.error_preview_message() },
          pathname: localizeHref("/docs/registry/error-component"),
          homeHref: localizeHref("/"),
          locale: getLocale(),
          className: "min-h-0",
          diagnostics: { app: "KrakStack", reference: "preview-error" },
        },
        onEmit: { Retry: () => Message.Retry() },
      }),
    ),
});
