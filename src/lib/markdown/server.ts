import { Array, Option, Result, Schema } from "effect";
import { Yaml } from "effect/encoding";
import {
  MarkdownTabsSource,
  type MarkdownCodeBlock as CodeBlockSchema,
} from "../../components/markdown/schema";

export type MarkdownCodeBlock = typeof CodeBlockSchema.Type;
const decodeTabs = Schema.decodeUnknownOption(MarkdownTabsSource);

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const decodeMarkdownCode = (value: string) =>
  value
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

const safeUrl = (value: string, image = false) => {
  if (
    value.startsWith("/") ||
    value.startsWith("#") ||
    value.startsWith("https://") ||
    value.startsWith("http://") ||
    (!image && value.startsWith("mailto:"))
  ) {
    return value;
  }
  return image ? "" : "#";
};

export const markdownOptions = {
  autolinks: true,
  headings: { ids: true },
  noHtmlBlocks: true,
  noHtmlSpans: true,
  tagFilter: true,
} satisfies Bun.markdown.Options;

export const markdownPlainText = (source: string, includeCode = false) =>
  Bun.markdown
    .render(
      source,
      {
        blockquote: (children) => `${children} `,
        code: (children) => (includeCode ? `${children} ` : " "),
        codespan: (children) => `${children} `,
        heading: (children) => `${children} `,
        html: () => " ",
        image: (children) => `${children} `,
        list: (children) => `${children} `,
        listItem: (children) => `${children} `,
        paragraph: (children) => `${children} `,
        table: (children) => `${children} `,
        td: (children) => `${children} `,
        th: (children) => `${children} `,
        tr: (children) => `${children} `,
      },
      markdownOptions,
    )
    .replace(/\s+/g, " ")
    .trim();

const compile = (source: string, allowTabs: boolean) => {
  const codeBlocks: MarkdownCodeBlock[] = [];
  const html = Bun.markdown.render(
    source,
    {
      blockquote: (children) => `<blockquote>${children}</blockquote>`,
      code: (children, meta) => {
        const index = codeBlocks.length;
        const code = decodeMarkdownCode(children.replace(/\n$/, ""));
        const language = meta?.language ?? "text";
        const yaml =
          allowTabs && language === "tabs" ? Yaml.parse(code) : undefined;
        const tabs =
          yaml && Result.isSuccess(yaml)
            ? decodeTabs(yaml.success)
            : Option.none();
        codeBlocks.push(
          Option.isSome(tabs)
            ? {
                code: "",
                language,
                tabs: Array.map(tabs.value, ({ markdown, ...tab }) => {
                  const { html, codeBlocks } = compile(markdown, false);
                  return { ...tab, html, codeBlocks };
                }),
              }
            : { code, language },
        );
        return `<markdown-code-block data-index="${index}"></markdown-code-block>`;
      },
      codespan: (children) => `<code data-inline-code>${children}</code>`,
      emphasis: (children) => `<em>${children}</em>`,
      heading: (children, { id, level }) => {
        const headingId = escapeHtml(id ?? "");
        const anchor =
          level === 2 || level === 3
            ? `<a href="#${headingId}" aria-hidden="true">#</a>`
            : "";
        return `<h${level} id="${headingId}">${children}${anchor}</h${level}>`;
      },
      hr: () => "<hr>",
      html: (children) => escapeHtml(children),
      image: (children, { src, title }) => {
        const resolvedSrc = safeUrl(src, true);
        if (!resolvedSrc) return children;
        const titleAttribute = title ? ` title="${escapeHtml(title)}"` : "";
        return `<img src="${escapeHtml(resolvedSrc)}" alt="${escapeHtml(children)}"${titleAttribute}>`;
      },
      link: (children, { href, title }) => {
        const resolvedHref = safeUrl(href);
        const external = /^https?:\/\//.test(resolvedHref);
        const titleAttribute = title ? ` title="${escapeHtml(title)}"` : "";
        const externalAttributes = external
          ? ' target="_blank" rel="noreferrer"'
          : "";
        return `<a href="${escapeHtml(resolvedHref)}"${titleAttribute}${externalAttributes}>${children}</a>`;
      },
      list: (children, { ordered, start }) =>
        ordered
          ? `<ol${start && start !== 1 ? ` start="${start}"` : ""}>${children}</ol>`
          : `<ul>${children}</ul>`,
      listItem: (children, { checked }) => {
        // Bun only recognizes task markers followed by a space.
        const compact =
          checked === undefined
            ? /^(<p>)?\[([xX ])\](?=\S)/.exec(children)
            : null;
        if (checked === undefined && !compact) return `<li>${children}</li>`;
        const done = checked ?? compact?.[2] !== " ";
        const content = compact
          ? `${compact[1] ?? ""}${children.slice(compact[0].length)}`
          : children;
        const checkbox = `<input type="checkbox" disabled${done ? " checked" : ""}> `;
        const body = content.startsWith("<p>")
          ? `<p>${checkbox}${content.slice(3)}`
          : `${checkbox}${content}`;
        return `<li data-markdown-task>${body}</li>`;
      },
      paragraph: (children) => `<p>${children}</p>`,
      strikethrough: (children) => `<del>${children}</del>`,
      strong: (children) => `<strong>${children}</strong>`,
      table: (children) =>
        `<div data-markdown-table><table>${children}</table></div>`,
      tbody: (children) => `<tbody>${children}</tbody>`,
      td: (children, meta) =>
        `<td${meta?.align ? ` align="${meta.align}"` : ""}>${children}</td>`,
      text: escapeHtml,
      th: (children, meta) =>
        `<th${meta?.align ? ` align="${meta.align}"` : ""}>${children}</th>`,
      thead: (children) => `<thead>${children}</thead>`,
      tr: (children) => `<tr>${children}</tr>`,
    },
    markdownOptions,
  );

  return { codeBlocks, html, source };
};

export const compileMarkdown = (source: string) => compile(source, true);
