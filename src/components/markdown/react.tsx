import type { ReactNode } from "react";

import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/utils";
import { markdownClass } from "./classes";
import { markdownSegments } from "./index";
import type { MarkdownContentProps } from "./schema";

export type { MarkdownContentProps } from "./schema";

export const MarkdownContent = ({
  className,
  codeBlocks,
  html,
  locale,
  messages,
}: MarkdownContentProps) => {
  const content: ReactNode[] = [];
  for (const segment of markdownSegments({ html, codeBlocks })) {
    const { block, index } = segment;
    content.push(
      <div
        key={`html-${index}`}
        dangerouslySetInnerHTML={{ __html: segment.html }}
      />,
    );
    if (block)
      content.push(
        <div className="my-5" key={`code-${index}`}>
          <CodeBlock
            code={block.code}
            language={block.language}
            locale={locale}
            messages={messages}
          />
        </div>,
      );
  }

  return <div className={cn(markdownClass, className)}>{content}</div>;
};
