import { Result, Schema } from "effect";
import { Yaml } from "effect/encoding";
import { compileMarkdownDocument } from "@/components/markdown/server";
import { DocsMetadata } from "./schema";

export const splitMarkdown = (file: string, text: string) => {
  const match = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(
    text,
  );
  if (!match) throw new Error(`Missing frontmatter in ${file}`);
  const parsed = Yaml.parse(match[1] ?? "");
  if (Result.isFailure(parsed))
    throw new Error(
      `Invalid frontmatter in ${file}: ${parsed.failure.message}`,
    );
  return {
    metadata: parsed.success,
    body: (match[2] ?? "").replace(/^\s*# [^\r\n]+\r?\n+/, ""),
  };
};

export const compilePage = (file: string, text: string) => {
  const { metadata, body } = splitMarkdown(file, text);
  const fields = Schema.decodeUnknownSync(DocsMetadata)(metadata);
  const headings: Array<{ id: string; title: string; depth: 2 | 3 }> = [];
  const ids = new Set<string>();
  const {
    html,
    codeBlocks,
    document,
    headings: compiledHeadings,
    searchText,
  } = compileMarkdownDocument(body);
  for (const { id, title, depth } of compiledHeadings) {
    if (!id || (depth !== 2 && depth !== 3)) continue;
    if (ids.has(id)) throw new Error(`Duplicate heading ${id} in ${file}`);
    ids.add(id);
    headings.push({ id, title, depth });
  }
  return {
    ...fields,
    html,
    codeBlocks,
    document,
    headings,
    searchText,
  };
};

export type CompiledPage = ReturnType<typeof compilePage>;
