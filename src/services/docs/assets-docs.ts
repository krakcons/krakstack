import { AssetsAccess } from "@krak-stack/registry/assets/access";
import {
  markdownHeadingIds,
  markdownInlineText,
  walkMarkdownBlocks,
} from "@/components/markdown";
import {
  decodeMarkdownDocument,
  encodeMarkdownDocument,
} from "@/components/markdown/schema";
import type { AccessTableProps } from "@/lib/access/table/schema";
import type { DocsPageSchema } from "./schema";

export const assetsMarkdownSections = ({
  document,
  codeBlocks,
}: Pick<typeof DocsPageSchema.Type, "document" | "codeBlocks">) => {
  const { blocks } = decodeMarkdownDocument(document);
  const markerIndex = (value: string) =>
    blocks.findIndex(
      (block) =>
        block._tag === "Paragraph" &&
        block.content.length === 1 &&
        block.content[0]._tag === "Text" &&
        block.content[0].value === value,
    );
  const access = markerIndex("{{assets-access-table}}");
  const api = markerIndex("{{assets-api-reference}}");
  if (access < 0 || api <= access) return;

  const headingId = markdownHeadingIds();
  let codeIndex = 0;
  const section = (start: number, end?: number) => {
    const firstCode = codeIndex;
    const sectionBlocks = blocks.slice(start, end);
    const headingIds: string[] = [];
    walkMarkdownBlocks(sectionBlocks, (block) => {
      if (block._tag === "Heading")
        headingIds.push(headingId(markdownInlineText(block.content)));
      if (
        block._tag === "CodeBlock" ||
        (block._tag === "Island" && block.name === "Tabs")
      )
        codeIndex++;
    });
    return {
      document: encodeMarkdownDocument({ blocks: sectionBlocks }),
      codeBlocks: codeBlocks.slice(firstCode, codeIndex),
      headingIds,
    };
  };
  return [
    section(0, access),
    section(access + 1, api),
    section(api + 1),
  ] as const;
};

export const assetsAccessTable = (locale: "en" | "fr"): AccessTableProps => ({
  access: AssetsAccess,
  locale,
  labels:
    locale === "fr"
      ? {
          roles: {
            owner: "Propriétaire",
            admin: "Administrateur",
            member: "Membre",
          },
          permissions: {
            asset: {
              label: "Fichier",
              actions: {
                list: "Lister",
                read: "Lire",
                create: "Téléverser",
                update: "Remplacer",
                delete: "Supprimer",
              },
            },
          },
        }
      : {
          permissions: {
            asset: {
              label: "File",
              actions: {
                list: "List",
                read: "Read",
                create: "Upload",
                update: "Replace",
                delete: "Delete",
              },
            },
          },
        },
});
