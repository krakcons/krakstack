import { Redacted } from "effect";
import type { Html } from "effect/ui/html";
import { CopyButton } from "@krak-stack/registry/copy-button/html";
import { KrakstackProvider } from "@krak-stack/registry/krakstack-provider/html";

export const appView = <Msg>(h: Html.H<Msg>, locale: string) =>
  KrakstackProvider(h, {
    props: { locale, locales: ["en", "fr"] },
    view: () =>
      CopyButton(h, {
        props: { value: Redacted.make("bun run dev"), copyVariant: "large" },
      }),
  });
