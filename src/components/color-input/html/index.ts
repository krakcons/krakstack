import { Html } from "effect/ui/html";
import { Input, InputGroup } from "@/components/effectcn/input";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { cn } from "@/lib/utils";
import { resolveColorInputClasses } from "../classes";
import {
  ColorPickerMessage,
  colorPickerBehaviours,
  colorPickerOptions,
  getColorPickerMessages,
  getColorPickerState,
  normalizeHex,
} from "../index";

export type {
  ColorPickerSharedProps as ColorInputProps,
  ColorPickerMessages,
  ColorPickerMessageTranslations,
} from "../schema";

export const ColorInput = Html.component({
  ...colorPickerOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...colorPickerBehaviours,
  view: (h, model) => {
    const colorInputClasses = resolveColorInputClasses(h.props.classes);
    const p = h.props;
    const copy = getColorPickerMessages(
      p.locale ?? h.reads.localeConfig?.locale,
      p.messages,
    );
    const { color, draft } = getColorPickerState(p.value, model);
    const invalid =
      p["aria-invalid"] ??
      (draft !== null && !normalizeHex(draft) ? true : undefined);
    return InputGroup(h, { class: p.className })
      .attr("role", "group")
      .attr("data-component", "color-picker")
      .children(
        Input(h, {
          class: "font-mono",
          props: { value: draft ?? color, disabled: p.disabled },
          onUpdate: ({ value }) => ColorPickerMessage.Edited({ text: value }),
        })
          .attrs({
            id: p.id,
            name: p.name,
            required: p.required ? "" : undefined,
            readonly: p.readOnly ? "" : undefined,
            autocomplete: "off",
            spellcheck: "false",
            "aria-label": p["aria-label"] ?? copy.input,
            "aria-describedby": p["aria-describedby"],
            "aria-invalid":
              invalid === true ? "true" : invalid === false ? "false" : invalid,
          })
          .on("blur", ColorPickerMessage.ResetDraft())
          .on("keydown", ({ key, composing }) =>
            !composing && (key === "Enter" || key === "Escape")
              ? ColorPickerMessage.ResetDraft()
              : undefined,
          ),
        // The browser owns the color dialog; effectcn has no color panel primitive.
        h.span.class(colorInputClasses.swatchContainer).children(
          h.input
            .class(cn(colorInputClasses.swatch, p.contentClassName))
            .attrs({ type: "color", "aria-label": copy.open })
            .disabled(Boolean(p.disabled || p.readOnly))
            .value(color.toLowerCase())
            .on("input", ({ value }) =>
              ColorPickerMessage.Picked({ text: value }),
            ),
        ),
      );
  },
});
