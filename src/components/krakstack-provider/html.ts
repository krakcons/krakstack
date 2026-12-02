import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { resolveKrakstackLocaleConfig } from "./index";

export const KrakstackProvider = Html.component({
  name: "KrakstackProvider",
  props: Schema.Struct({
    locale: Schema.String,
    locales: Schema.optional(Schema.Array(Schema.String)),
  }).annotate({ identifier: "KrakstackLocaleConfig" }),
  model: Schema.Null,
  message: Schema.Never,
  shares: { value: ({ props }) => resolveKrakstackLocaleConfig(props) },
  restore: false,
}).make({
  init: () => null,
  update: () => null,
});

export const krakstackLocaleRead = {
  owner: KrakstackProvider,
  optional: true,
} as const;
