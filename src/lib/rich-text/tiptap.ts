import { Extension, type Extensions } from "@tiptap/core";
import Mention from "@tiptap/extension-mention";
import StarterKit from "@tiptap/starter-kit";
import { Plugin } from "@tiptap/pm/state";
import { Schema } from "effect";
import { RichTextDocument, RichTextLink, RichTextVariable } from "./schema";

export const richTextMention = (
  variables: () => readonly RichTextVariable[] = () => [],
) =>
  Mention.configure({
    deleteTriggerWithBackspace: true,
    HTMLAttributes: {
      class: "rounded bg-primary/10 px-1 font-mono text-primary",
      contenteditable: "false",
    },
    renderText: ({ node }) => `{{${node.attrs.id}}}`,
    renderHTML: ({ node }) => {
      const id = Schema.decodeUnknownSync(RichTextVariable.fields.key)(
        node.attrs.id,
      );
      const label =
        variables().find((variable) => variable.key === id)?.label ??
        node.attrs.label ??
        id;
      return [
        "span",
        {
          "data-type": "mention",
          "data-id": id,
          contenteditable: "false",
          class: "rounded bg-primary/10 px-1 font-mono text-primary",
        },
        `{{${label}}}`,
      ];
    },
    suggestion: { items: () => [] },
  });

/** Standard Tiptap nodes and marks; no custom block grammar or JSON conversion. */
export const richTextExtensions = ({
  variables = () => [],
}: { variables?: () => readonly RichTextVariable[] } = {}): Extensions => [
  StarterKit.configure({
    link: {
      openOnClick: false,
      autolink: false,
      linkOnPaste: false,
      isAllowedUri: (url) => Schema.is(RichTextLink)(url),
    },
    undoRedo: { depth: 100 },
    heading: { levels: [1, 2, 3] },
  }),
  richTextMention(variables),
];

/** Reject unsafe boundary values and optional text limits without changing JSON. */
export const richTextValidation = ({
  maxLength,
  onInvalid,
}: {
  maxLength: () => number | undefined;
  onInvalid: (invalid: boolean) => void;
}) =>
  Extension.create({
    name: "richTextValidation",
    addProseMirrorPlugins: () => [
      new Plugin({
        filterTransaction: (transaction) => {
          if (!transaction.docChanged) return true;
          const limit = maxLength();
          const text = transaction.doc.textBetween(
            0,
            transaction.doc.content.size,
            "\n",
            (node) =>
              node.type.name === "mention" ? `{{${node.attrs.id}}}` : "",
          );
          const valid =
            Schema.is(RichTextDocument)(transaction.doc.toJSON()) &&
            (limit === undefined || text.length <= limit);
          onInvalid(!valid);
          return valid;
        },
      }),
    ],
  });
