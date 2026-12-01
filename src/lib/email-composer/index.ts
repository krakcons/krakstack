import { composeReactEmail, EmailNode } from "@react-email/editor/core";
import { StarterKit } from "@react-email/editor/extensions";
import type { Editor, Extensions } from "@tiptap/core";
import { Effect, Schema } from "effect";
import { richTextMention } from "@/lib/rich-text/tiptap";
import { RichTextLink, RichTextVariable } from "@/lib/rich-text/schema";
import { EmailComposerExportError, EmailExport } from "./schema";

/** Upstream React Email extensions and serializer, not the legacy email model. */
export const createEmailComposerExtensions = (
  resolveVariable: (key: string) => string = (key) => `{{${key}}}`,
): Extensions => [
  StarterKit.configure({
    Link: {
      openOnClick: false,
      autolink: false,
      linkOnPaste: false,
      isAllowedUri: (url) => Schema.is(RichTextLink)(url),
    },
    TwoColumns: false,
    ThreeColumns: false,
    FourColumns: false,
    ColumnsColumn: false,
  }),
  EmailNode.from(richTextMention(), ({ node }) =>
    resolveVariable(
      Schema.decodeUnknownSync(RichTextVariable.fields.key)(node.attrs?.id),
    ),
  ),
];

export const emailComposerExtensions = createEmailComposerExtensions();

export const exportEmail = Effect.fn("EmailComposer.export")(function* ({
  editor,
}: {
  editor: Editor;
}) {
  const result = yield* Effect.tryPromise({
    try: () => composeReactEmail({ editor, pretty: false }),
    catch: (cause) => new EmailComposerExportError({ cause }),
  });
  return yield* Schema.decodeEffect(EmailExport)({
    html: result.unformattedHtml,
    text: result.text,
  }).pipe(Effect.mapError((cause) => new EmailComposerExportError({ cause })));
});
