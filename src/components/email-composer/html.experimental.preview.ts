import { Html } from "effect/ui/html";
import { RichTextDocument } from "@/lib/rich-text/schema";
import { getLocale } from "@/paraglide/runtime";
import { RichTextEditorEvents as Message } from "@/components/rich-text-editor";
import { EmailComposer } from "./html.experimental";
import { emailComposerExample } from "./index.preview";

export const Preview = Html.component({
  name: "EmailComposerPreview",
  model: RichTextDocument,
  message: Message,
}).make({
  init: () => emailComposerExample(getLocale() === "fr" ? "fr" : "en").value,
  update: { Changed: ($, { value }) => $.set(value) },
  view: (h, value) =>
    h.div.class("space-y-4").children(
      EmailComposer(h, {
        props: {
          ...emailComposerExample(getLocale() === "fr" ? "fr" : "en"),
          value,
        },
        onEmit: { Changed: Message.Changed },
      }),
    ),
});
