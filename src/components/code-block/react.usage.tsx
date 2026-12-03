import { CodeBlock } from "@krak-stack/registry/code-block/react";

export const Example = ({ source }: { source: string }) => (
  <CodeBlock
    code={source}
    language="tsx"
    messages={{ en: { copy: "Copy code", copied: "Copied" } }}
  />
);
