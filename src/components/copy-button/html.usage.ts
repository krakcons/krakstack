import { Redacted } from "effect";
import type { Html } from "effect/ui/html";
import { CopyButton } from "@krak-stack/registry/copy-button/html";

export const copyCommand = <Msg>(h: Html.H<Msg>) =>
  CopyButton(h, {
    props: {
      value: Redacted.make("bun run dev"),
      valueDescription: "development command",
      copyVariant: "large",
      variant: "secondary",
    },
  });
