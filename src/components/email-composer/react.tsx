import { Effect } from "effect";
import { useEffect, useEffectEvent, useState } from "react";
import type { Editor } from "@tiptap/core";
import {
  RichTextEditor,
  type RichTextEditorProps,
} from "@/components/ui/rich-text-editor";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import {
  createEmailComposerExtensions,
  exportEmail,
} from "@/lib/email-composer";
import { useModel } from "@/lib/effect-ui-adapter/use-model";
import {
  EmailComposerMessage,
  EmailComposerModel,
  emailComposerMessages,
  resolveVariableSample,
} from "./index";
import type { EmailComposerSharedProps } from "./schema";

export type EmailComposerProps = EmailComposerSharedProps &
  Pick<RichTextEditorProps, "onChange" | "contentStyle">;

/** A writing surface with a live React Email preview using variable samples. */
export const EmailComposer = ({
  previewMessages,
  ...props
}: EmailComposerProps) => {
  const locale = useKrakstackLocale(props.locale);
  const copy = emailComposerMessages(locale, previewMessages);
  const [editor, setEditor] = useState<Editor | null>(null);
  const {
    model: { email, previewError },
    send,
  } = useModel(EmailComposerModel, props);
  const resolveVariable = useEffectEvent((key: string) =>
    resolveVariableSample(props.variables ?? [], key),
  );
  const [extensions] = useState(() =>
    createEmailComposerExtensions((key) => resolveVariable(key)),
  );

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    let current = true;
    void Effect.runPromise(
      exportEmail({ editor }).pipe(
        Effect.match({
          onFailure: () => {
            if (current) send(EmailComposerMessage.Failed());
          },
          onSuccess: (result) => {
            if (current) send(EmailComposerMessage.Exported({ email: result }));
          },
        }),
      ),
    );
    return () => {
      current = false;
    };
  }, [editor, props.value, props.variables, send]);

  return (
    <div data-slot="email-composer" className="min-w-0 space-y-3">
      <RichTextEditor {...props} extensions={extensions} onReady={setEditor} />
      {previewError ? (
        <p role="alert" className="text-destructive text-sm">
          {copy.error}
        </p>
      ) : null}
      <iframe
        title={copy.preview}
        sandbox=""
        srcDoc={email?.html ?? ""}
        className="h-64 w-full rounded-lg border bg-white"
      />
      <label className="grid gap-2 text-sm">
        {copy.text}
        <textarea
          readOnly
          value={email?.text ?? ""}
          className="min-h-24 w-full rounded-lg border p-3"
        />
      </label>
    </div>
  );
};
