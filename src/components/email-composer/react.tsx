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
import type { EmailExport } from "@/lib/email-composer/schema";

export type EmailComposerProps = Omit<
  RichTextEditorProps,
  "extensions" | "onReady"
> & {
  previewMessages?: Partial<{
    preview: string;
    text: string;
    error: string;
  }>;
};

const labels = {
  en: {
    preview: "Email preview",
    text: "Plain-text email",
    error: "The email preview could not be generated. Please try again.",
  },
  fr: {
    preview: "Aperçu du courriel",
    text: "Courriel en texte brut",
    error: "L’aperçu du courriel n’a pas pu être généré. Veuillez réessayer.",
  },
};

/** A writing surface with a live React Email preview using variable samples. */
export const EmailComposer = ({
  previewMessages,
  ...props
}: EmailComposerProps) => {
  const locale = useKrakstackLocale(props.locale).startsWith("fr")
    ? "fr"
    : "en";
  const copy = { ...labels[locale], ...previewMessages };
  const [editor, setEditor] = useState<Editor | null>(null);
  const [email, setEmail] = useState<EmailExport | null>(null);
  const [previewError, setPreviewError] = useState(false);
  const resolveVariable = useEffectEvent(
    (key: string) =>
      props.variables?.find((variable) => variable.key === key)?.sample ??
      `{{${key}}}`,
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
            if (current) {
              setEmail(null);
              setPreviewError(true);
            }
          },
          onSuccess: (result) => {
            if (current) {
              setEmail(result);
              setPreviewError(false);
            }
          },
        }),
      ),
    );
    return () => {
      current = false;
    };
  }, [editor, props.value, props.variables]);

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
