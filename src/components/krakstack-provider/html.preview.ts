import { Redacted, Schema } from "effect";
import { Html } from "effect/ui/html";
import { CopyButton } from "@/components/copy-button/html";
import { KrakstackProvider } from "./html";
import { providerPreview } from "./index.preview";

export const Preview = Html.component({
  name: "KrakstackProviderPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    KrakstackProvider(h, {
      props: providerPreview.props,
      view: () =>
        CopyButton(h, {
          props: {
            ...providerPreview.copyButton,
            value: Redacted.make(providerPreview.copyButton.value),
          },
        }),
    }),
});
