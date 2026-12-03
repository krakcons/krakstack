import { Schema } from "effect";
import { UiSchema, View } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { Stepper, StepperContent } from "./html";
import { compactSteps, formSteps, verticalSteps } from "./index.preview";
import type { StepperStep } from "./schema";

const Message = UiSchema.TaggedEnum({
  Go: { index: Schema.Int },
  NameChanged: { name: Schema.String },
}).annotate({ identifier: "InteractiveStepperPreviewMessage" });
const Interactive = Html.component({
  name: "InteractiveStepperPreview",
  props: Schema.Struct({ form: Schema.Boolean }),
  model: Schema.Struct({
    index: Schema.Int,
    name: Schema.String,
    direction: Schema.Literals(["none", "forward", "backward"]),
  }).annotate({ identifier: "InteractiveStepperPreviewModel" }),
  message: Message,
}).make({
  init: () => ({ index: 0, name: "", direction: "none" }),
  update: {
    Go: ($, { index }) =>
      index >= 0 && index < 3 && index !== $.model.index
        ? $.evolve({
            index,
            direction: index > $.model.index ? "forward" : "backward",
          })
        : $.model,
    NameChanged: ($, { name }) => $.evolve({ name }),
  },
  view: (h, { index, direction, name }) => {
    const { form } = h.props;
    const steps = (form ? formSteps() : compactSteps()).map(
      (step, position): StepperStep => ({
        ...step,
        disabled: form && position > index,
        state: position < index ? "completed" : "upcoming",
      }),
    );
    const current = steps[index];
    if (!current) return View.text("");
    const nameId = h.id("name");
    const last = index === steps.length - 1;
    const title = form
      ? m.stepper_example_form_title()
      : m.stepper_preview_title();
    const contents = [
      Stepper(h, {
        props: {
          steps,
          currentStep: current.id,
          variant: "underline",
          selectable: true,
          locale: getLocale(),
          "aria-label": form ? title : undefined,
        },
        onEmit: {
          StepSelected: ({ step }) =>
            Message.Go({
              index: steps.findIndex((item) => item.id === step.id),
            }),
        },
      }),
      StepperContent(h, {
        props: {
          step: current.id,
          direction,
          animate: true,
          focusTarget: "h3",
        },
        slots: {
          content: h.div
            .class(
              form
                ? "min-h-40 space-y-4 rounded-lg border p-5"
                : "rounded-lg border p-5",
            )
            .children(
              h.h3
                .attr("tabindex", "-1")
                .class("font-medium outline-none")
                .children(current.label),
              !form
                ? h.p
                    .class("text-muted-foreground mt-2 text-sm")
                    .children(m.stepper_preview_content())
                : index === 0
                  ? h.div.class("space-y-2").children(
                      h.label
                        .attr("for", nameId)
                        .class("text-sm font-medium")
                        .children(m.stepper_example_name()),
                      h.input
                        .attrs({ id: nameId, required: "" })
                        .value(name)
                        .class(
                          "border-input focus-visible:ring-ring/50 h-9 w-full rounded-md border bg-transparent px-3 text-sm focus-visible:ring-2 focus-visible:outline-none",
                        )
                        .on("input", ({ value }) =>
                          Message.NameChanged({ name: value }),
                        ),
                    )
                  : index === 1
                    ? h.dl
                        .class("text-sm")
                        .children(
                          h.dt
                            .class("text-muted-foreground")
                            .children(m.stepper_example_name()),
                          h.dd.class("mt-1 break-words").children(name),
                        )
                    : h.p
                        .class("text-muted-foreground text-sm")
                        .children(m.stepper_example_finished()),
            ),
        },
      }),
      h.div.class("flex justify-between gap-3").children(
        index > 0
          ? Button(h, {
              variant: "outline",
              props: { type: "button" },
              onPress: Message.Go({ index: index - 1 }),
            }).children(m.stepper_preview_previous())
          : h.span,
        Button(h, {
          props: { type: form && !last ? "submit" : "button" },
          onPress:
            form && !last
              ? undefined
              : Message.Go({ index: last ? 0 : index + 1 }),
        }).children(
          last
            ? m.stepper_preview_restart()
            : form && index === 1
              ? m.stepper_example_confirm()
              : m.stepper_preview_continue(),
        ),
      ),
    ] as const;
    return h.section
      .attr("data-example", form ? "form-stepper" : "compact-stepper")
      .class("bg-card text-card-foreground space-y-6 rounded-xl border p-6")
      .children(
        h.header.children(
          h.h2.class("font-semibold").children(title),
          h.p
            .class("text-muted-foreground text-sm")
            .children(
              form
                ? m.stepper_example_form_description()
                : m.stepper_preview_description(),
            ),
        ),
        form
          ? h.form
              .class("space-y-6")
              .on(
                "submit",
                () => (last ? undefined : Message.Go({ index: index + 1 })),
                { preventDefault: true },
              )
              .children(...contents)
          : h.div.class("space-y-6").children(...contents),
      );
  },
});

export const Preview = Html.component({
  name: "StepperPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div.class("space-y-8").children(
      Interactive(h, { key: "compact", props: { form: false } }),
      Interactive(h, { key: "form", props: { form: true } }),
      h.section
        .attr("data-example", "vertical-stepper")
        .class("bg-card text-card-foreground space-y-6 rounded-xl border p-6")
        .children(
          h.header.children(
            h.h2
              .class("font-semibold")
              .children(m.stepper_example_vertical_title()),
            h.p
              .class("text-muted-foreground text-sm")
              .children(m.stepper_example_vertical_description()),
          ),
          Stepper(h, {
            props: {
              steps: verticalSteps(),
              currentStep: "configure",
              orientation: "vertical",
              variant: "underline",
              locale: getLocale(),
              "aria-label": m.stepper_example_vertical_title(),
            },
            onEmit: { StepSelected: () => undefined },
          }),
        ),
    ),
});
