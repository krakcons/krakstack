import { Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { getSupportFormMessages, SendSupport, SupportDialog } from "./html";
import { getSupportPreviewProps } from "./index.preview";

export const Preview = Html.component({
  name: "SupportPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const locale = getLocale();
    const { onSubmit, messages, supportEmail } = getSupportPreviewProps();
    const dialog = SupportDialog.pipe(
      Component.provide(SendSupport.layerFromSubmit(onSubmit)),
    );
    return h.div(
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.support_preview_local_only()),
      h.div.class("grid min-h-24 place-items-center").children(
        dialog(h, {
          props: {
            supportEmail,
            messages: getSupportFormMessages(locale, {
              [locale]: {
                ...messages?.[locale],
                title: m.support_feedback(),
                success: m.support_preview_success(),
              },
            }),
          },
        }),
      ),
    );
  },
});
