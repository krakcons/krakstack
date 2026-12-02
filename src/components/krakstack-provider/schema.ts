import { Schema } from "effect";

export const KrakstackLocaleConfigSchema = Schema.Struct({
  locale: Schema.String,
  locales: Schema.optional(Schema.Array(Schema.String)),
}).annotate({ identifier: "KrakstackLocaleConfig" });

export type KrakstackLocaleConfig = typeof KrakstackLocaleConfigSchema.Type;
