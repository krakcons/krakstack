import { useId, useMemo, useState } from "react";
import { MarkdownContent } from "@/components/markdown/react";
import { compileMarkdown } from "@/components/markdown/server";
import { Button } from "@/components/ui/button";
import { markdownInputExample, markdownInputLayouts } from "../index.preview";
import { MarkdownInput } from ".";

export const Preview = () => {
  const example = markdownInputExample();
  const [value, setValue] = useState<string>(example.value);
  const [layout, setLayout] =
    useState<keyof typeof markdownInputLayouts>("standard");
  const previewId = useId();
  const compiled = useMemo(
    () =>
      compileMarkdown(value, {
        headingIdPrefix: `markdown-preview-${previewId}-`,
        allowTabs: false,
      }),
    [value, previewId],
  );
  return (
    <div className="space-y-4">
      <div role="group" aria-label={example.layout} className="flex gap-1">
        {example.layouts.map(({ value, label }) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={layout === value ? "secondary" : "ghost"}
            aria-pressed={layout === value}
            onClick={() => setLayout(value)}
          >
            {label}
          </Button>
        ))}
      </div>
      <MarkdownInput
        label={example.label}
        locale={example.locale}
        value={value}
        variables={example.variables}
        features={markdownInputLayouts[layout]}
        onChange={setValue}
      />
      <section aria-label={example.preview} className="space-y-2">
        <div aria-hidden="true" className="text-sm font-medium">
          {example.preview}
        </div>
        <MarkdownContent
          className="rounded-lg border p-4 text-base!"
          html={compiled.html}
          codeBlocks={compiled.codeBlocks}
          locale={example.locale}
        />
      </section>
      <figure className="space-y-2">
        <figcaption className="text-sm font-medium">
          {example.source}
        </figcaption>
        <pre className="overflow-auto rounded-lg border p-3 text-sm whitespace-pre-wrap">
          {value}
        </pre>
      </figure>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => setValue(example.value)}
      >
        {example.reset}
      </Button>
    </div>
  );
};
