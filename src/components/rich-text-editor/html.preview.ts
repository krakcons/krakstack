import { Html } from "effect/ui/html";
import { RichTextDocument } from "@/lib/rich-text/schema";
import { richTextPlainText } from "@/lib/rich-text/model";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { RichTextEditor } from "./html";
import { RichTextEditorEvents as Message } from "./index";
import { richTextExample } from "./index.preview";

export const Preview = Html.component({
  name: "RichTextEditorPreview",
  model: RichTextDocument,
  message: Message,
}).make({
  init: () => richTextExample(getLocale() === "fr" ? "fr" : "en").value,
  update: { Changed: ($, { value }) => $.set(value) },
  view: (h, value) => {
    const example = richTextExample(getLocale() === "fr" ? "fr" : "en");
    return h.div.class("space-y-4").children(
      RichTextEditor(h, {
        props: { ...example, value },
        onEmit: { Changed: Message.Changed },
      }),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.email_editor_demo_rich_help()),
      h.pre
        .class(
          "overflow-auto rounded-lg border p-3 text-xs whitespace-pre-wrap",
        )
        .children(
          richTextPlainText(
            value,
            Object.fromEntries(
              example.variables.map(({ key, sample }) => [key, sample]),
            ),
          ),
        ),
    );
  },
});
