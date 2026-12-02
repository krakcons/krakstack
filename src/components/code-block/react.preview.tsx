import { CodeBlock } from "./react";

export const Preview = () => (
  <CodeBlock
    code="const total = [20, 15, 7].reduce((sum, n) => sum + n, 0);"
    language="ts"
  />
);
