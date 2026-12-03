import { Schema } from "effect";

const ClassNames = Schema.Struct({
  visual: Schema.optional(Schema.String),
  image: Schema.optional(Schema.String),
  icon: Schema.optional(Schema.String),
  content: Schema.optional(Schema.String),
  label: Schema.optional(Schema.String),
  subtitle: Schema.optional(Schema.String),
}).annotate({ identifier: "AppBrandClassNames" });

export const AppBrandPropsSchema = Schema.Struct({
  classes: Schema.optional(
    Schema.Struct({
      ...ClassNames.fields,
      root: Schema.optionalKey(Schema.String),
    }).annotate({ identifier: "AppBrandClassOverrides" }),
  ),
  label: Schema.String,
  subtitle: Schema.String,
  imageSrc: Schema.optional(Schema.String),
  className: Schema.optional(Schema.String),
  classNames: Schema.optional(ClassNames),
  variant: Schema.optional(Schema.Literals(["default", "sidebar"])),
}).annotate({ identifier: "AppBrandSharedProps" });

export type AppBrandClassNames = typeof ClassNames.Type;
export type AppBrandSharedProps = typeof AppBrandPropsSchema.Type;
