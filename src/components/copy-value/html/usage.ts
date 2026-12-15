import { Redacted } from "effect";
import type { Html } from "effect/ui/html";
import { CopyValue } from "@krak-stack/registry/copy-value/html";

export const showToken = <Msg>(h: Html.H<Msg>, token: string) =>
  CopyValue(h, {
    props: {
      value: Redacted.make(token),
      label: "Access token",
      showLabel: true,
      secret: true,
      autoHideDelay: 5000,
    },
  });
