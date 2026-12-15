import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import { resolveChoiceCardsClasses } from "../classes";
import { toggleChoice } from "../index";
import { ChoiceCardsPropsSchema } from "../schema";

export type {
  ChoiceCardsSharedProps as ChoiceCardsProps,
  ChoiceCardHtmlOption as ChoiceCardOption,
} from "../schema";

const cardIcon = (
  icon: NonNullable<import("../schema").ChoiceCardHtmlOption["icon"]>,
) =>
  createLucideIcon(
    icon.flatMap(([tag, attrs]) =>
      tag === "path" ||
      tag === "circle" ||
      tag === "ellipse" ||
      tag === "line" ||
      tag === "polyline" ||
      tag === "polygon" ||
      tag === "rect"
        ? [[tag, attrs]]
        : [],
    ),
  );
const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.String, checked: Schema.Boolean },
  Blurred: {},
});
const Events = UiSchema.TaggedEnum({
  SingleChanged: { value: Schema.String },
  MultipleChanged: { value: Schema.Array(Schema.String) },
  Blurred: {},
});
const options = {
  name: "ChoiceCards",
  props: ChoiceCardsPropsSchema,
  model: Schema.Null,
  message: Message,
  events: Events,
} as const;
const Definition = Html.component(options);

export const ChoiceCards = Definition.make({
  init: () => null,
  update: Component.define(options).update({
    Changed: ($, { value, checked }) => {
      const p = $.props;
      if (
        p.disabled ||
        !p.options.some((option) => option.value === value && !option.disabled)
      )
        return null;
      return p.mode === "single"
        ? checked
          ? $.set(null).emit(Events.SingleChanged({ value }))
          : null
        : $.set(null).emit(
            Events.MultipleChanged({
              value: toggleChoice(p.value, value, checked),
            }),
          );
    },
    Blurred: ($) => $.set(null).emit(Events.Blurred()),
  }),
  view: (h) => {
    const choiceCardsClasses = resolveChoiceCardsClasses(h.props.classes);
    const p = h.props;
    const descriptionId = h.id("description");
    const errorId = h.id("error");
    const describedBy =
      [p.description && descriptionId, p.error && errorId]
        .filter(Boolean)
        .join(" ") || undefined;
    const aria = {
      "aria-invalid": p.error ? ("true" as const) : undefined,
      "aria-describedby": describedBy,
    };
    return h.fieldset
      .attrs({
        ...aria,
        disabled: p.disabled ? "" : undefined,
        "data-slot": "choice-cards",
      })
      .class(cn(choiceCardsClasses.root, p.containerClassName))
      .on("focusout", ({ within }) => (within ? undefined : Message.Blurred()))
      .children(
        h.legend.class(choiceCardsClasses.label).children(p.label),
        p.description &&
          h.p
            .attr("id", descriptionId)
            .class(choiceCardsClasses.description)
            .children(p.description),
        h.div.class(cn(choiceCardsClasses.grid, p.className)).children(
          ...p.options.map((option) => {
            const checked =
              p.mode === "single"
                ? p.value === option.value
                : p.value.includes(option.value);
            const disabled = p.disabled || option.disabled;
            return h.label
              .key(option.value)
              .attrs({
                "data-slot": "choice-card",
                "data-state": checked ? "checked" : "unchecked",
              })
              .class(
                "bg-card has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-ring flex cursor-pointer items-start gap-3 rounded-lg border p-4 text-sm has-focus-visible:ring-2 has-disabled:cursor-not-allowed has-disabled:opacity-50",
              )
              .children(
                // Keep native radio grouping, required validation, and repeated checkbox values.
                h.input
                  .attrs({
                    ...aria,
                    type: p.mode === "single" ? "radio" : "checkbox",
                    name: p.name,
                    required:
                      p.mode === "single" && p.required ? "" : undefined,
                  })
                  .class(choiceCardsClasses.radio)
                  .disabled(Boolean(disabled))
                  .value(option.value)
                  .checked(checked)
                  .on("change", ({ checked }) =>
                    Message.Changed({ value: option.value, checked }),
                  ),
                option.icon &&
                  cardIcon(option.icon)(h, { size: 20, className: "shrink-0" }),
                h.span
                  .class(choiceCardsClasses.optionDetails)
                  .children(
                    h.span.class("font-medium").children(option.label),
                    option.description &&
                      h.span
                        .class("text-muted-foreground")
                        .children(option.description),
                  ),
              );
          }),
        ),
        p.error &&
          h.p
            .attrs({ id: errorId, role: "alert" })
            .class(choiceCardsClasses.error)
            .children(p.error),
      );
  },
});
