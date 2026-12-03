// Not published: React Email's exporter and extensions still require React.
import { Effect, Schema, Stream } from "effect";
import { Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Editor } from "@tiptap/core";
import { makeRichTextEditor } from "@/components/rich-text-editor/html";
import { inputVariants } from "@/components/effectcn/input";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  createEmailComposerExtensions,
  exportEmail,
} from "@/lib/email-composer";
import { RichTextDocument, RichTextVariable } from "@/lib/rich-text/schema";
import {
  EmailComposerMessage as Message,
  emailComposerBehaviours,
  emailComposerMessages,
  emailComposerHtmlOptions,
  emailComposerHtmlUpdate,
  resolveVariableSample,
} from "./index";

export type { EmailComposerSharedProps as EmailComposerProps } from "./schema";
export { EmailComposerPropsSchema } from "./schema";
export { RichTextEditorEvents as EmailComposerEvents } from "@/components/rich-text-editor";

const Writer = makeRichTextEditor("EmailComposerWriter", (variables) =>
  createEmailComposerExtensions((key) =>
    resolveVariableSample(variables(), key),
  ),
);

const ExportPreview = Mount.makeStream(
  "EmailComposer.exportPreview",
  {
    args: {
      value: RichTextDocument,
      variables: Schema.Array(RichTextVariable),
    },
  },
  (node: HTMLIFrameElement, initial, changes) =>
    Stream.switchMap(
      Stream.concat(Stream.make(initial), changes),
      ({ value, variables }) =>
        Stream.fromEffect(
          Effect.acquireUseRelease(
            Effect.sync(
              () =>
                new Editor({
                  element: node.ownerDocument.createElement("div"),
                  content: value,
                  extensions: createEmailComposerExtensions((key) =>
                    resolveVariableSample(variables, key),
                  ),
                }),
            ),
            (editor) => exportEmail({ editor }),
            (editor) => Effect.sync(() => editor.destroy()),
          ).pipe(
            Effect.matchCause({
              onSuccess: (email) => Message.Exported({ email }),
              onFailure: () => Message.Failed(),
            }),
          ),
        ),
    ),
);

export const EmailComposer = Html.component({
  ...emailComposerHtmlOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  init: emailComposerBehaviours.init,
  update: emailComposerHtmlUpdate,
  view: (h, model) => {
    const { previewMessages, ...props } = h.props;
    const copy = emailComposerMessages(
      props.locale ?? h.reads.localeConfig?.locale ?? "en",
      previewMessages,
    );
    return h.div
      .class("min-w-0 space-y-3")
      .attr("data-slot", "email-composer")
      .children(
        Writer(h, {
          props,
          onEmit: { Changed: ({ value }) => Message.Changed({ value }) },
        }),
        model.previewError &&
          h.p
            .attr("role", "alert")
            .class("text-destructive text-sm")
            .children(copy.error),
        h.iframe
          .class("h-64 w-full rounded-lg border bg-white")
          .attrs({
            title: copy.preview,
            sandbox: "",
            srcdoc: model.email?.html ?? "",
            referrerpolicy: "no-referrer",
          })
          .onMount(
            ExportPreview({
              value: props.value,
              variables: props.variables ?? [],
            }).pipe(Mount.map((message) => message)),
          ),
        h.label.class("grid gap-2 text-sm").children(
          copy.text,
          h.textarea
            .class(inputVariants({ class: "h-auto min-h-24 py-3" }))
            .attr("readonly", "")
            .value(model.email?.text ?? ""),
        ),
      );
  },
});
