import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Field as KitField } from "effect/ui/kit";
import type { FieldOptions } from "./index";
import "./styles.css";

type Tags<Msg> = View.WithTags<Msg, unknown, Html.Elements>;
type Control<Msg> = ReturnType<
  (Tags<Msg>["input"] | Tags<Msg>["textarea"])["style"]
>;

export const Field = <Msg, R = never>(
  h: Tags<Msg>,
  {
    key,
    label,
    control,
    className,
    hideLabel,
    description,
    error,
  }: FieldOptions & {
    key: string;
    label: string | View.Content<NoInfer<Msg>, R>;
    control: Control<NoInfer<Msg>>;
  },
) =>
  KitField<Msg, R>(h, {
    key,
    props: {
      invalid: error ? true : undefined,
      described: Boolean(description),
    },
    view: (field) =>
      field
        .root(h.div.class("krak-field"))
        .children(
          field
            .label(
              h.label
                .class("krak-field-label")
                .attr("data-hidden", hideLabel ? "" : undefined),
            )
            .children(label),
          field.control(control.class("krak-field-control", className)),
          description &&
            field
              .description(h.p.class("krak-field-description"))
              .children(description),
          error && field.error(h.p.class("krak-field-error"))?.children(error),
        ),
  });
