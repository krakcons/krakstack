import type { Html } from "effect/ui/html";
import { CodeBlock } from "@krak-stack/registry/code-block/html";

export const example = <Msg>(h: Html.H<Msg>, source: string) =>
  CodeBlock(h, { props: { code: source, language: "tsx" } });
