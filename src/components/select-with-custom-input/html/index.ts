import { Html } from "effect/ui/html";
import { Select } from "effect/ui/kit";
import { Input } from "@/components/effectcn/input";
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectList,
  SelectPopup,
  SelectPositioner,
  SelectTrigger,
  SelectValue,
} from "@/components/effectcn/select";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { cn } from "@/lib/utils";
import { resolveSelectWithCustomInputClasses } from "../classes";
import {
  getSelectedOption,
  selectWithCustomInputBehaviours,
  SelectWithCustomInputMessage as Message,
  selectWithCustomInputOptions,
  selectWithCustomInputPlaceholder,
} from "../index";

export type {
  SelectWithCustomInputSharedProps as SelectWithCustomInputProps,
  SelectWithCustomInputOption,
  SelectWithCustomInputValue,
} from "../schema";

export const SelectWithCustomInput = Html.component({
  ...selectWithCustomInputOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...selectWithCustomInputBehaviours,
  view: (h, model) => {
    const selectWithCustomInputClasses = resolveSelectWithCustomInputClasses(
      h.props.classes,
    );
    const p = h.props;
    const selected = getSelectedOption(p);
    const descriptionId = h.id("description");
    const errorId = h.id("error");
    const customId = h.id("custom");
    const describedBy =
      [p.description && descriptionId, p.error && errorId]
        .filter(Boolean)
        .join(" ") || undefined;
    const aria = {
      "aria-invalid": p.error ? ("true" as const) : undefined,
      "aria-describedby": describedBy,
    };
    const placeholder =
      p.placeholder ??
      selectWithCustomInputPlaceholder(
        p.locale ?? h.reads.localeConfig?.locale,
      );
    return Select(h, {
      props: {
        open: model.open,
        items: p.options,
        value: selected?.value ?? null,
        placeholder,
        name: p.name,
        required: p.required,
        disabled: p.disabled,
        readOnly: p.readOnly,
        alignItemWithTrigger: false,
      },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => Message.Closed(),
        Picked: ({ value }) =>
          Message.Picked({ value: typeof value === "string" ? value : null }),
        Settled: () => undefined,
      },
      view: (select) =>
        h.div
          .attrs({
            "data-slot": "select-with-custom-input",
            "data-state": selected?.input ? "custom" : "preset",
          })
          .class(cn(selectWithCustomInputClasses.root, p.className))
          .children(
            SelectLabel(h, select).children(p.label),
            SelectTrigger(h, select, {
              class: cn(
                selectWithCustomInputClasses.select,
                p.triggerClassName,
              ),
            })
              .attrs({
                ...aria,
                "data-component": "select-with-custom-input-trigger",
              })
              .children(SelectValue(h, select), SelectIcon(h, select)),
            SelectPositioner(h, select).children(
              SelectPopup(h, select, { class: p.contentClassName }).children(
                SelectList(h, select).children(
                  ...p.options.map(({ value, label }) =>
                    SelectItem(h, select, { value })
                      .key(value)
                      .children(
                        SelectItemText(h, select).children(label),
                        SelectItemIndicator(h, select, { value }),
                      ),
                  ),
                ),
              ),
            ),
            selected?.input &&
              h.div
                .class(selectWithCustomInputClasses.customField)
                .attr("data-slot", "select-with-custom-input-field")
                .children(
                  h.label
                    .attr("for", customId)
                    .class(selectWithCustomInputClasses.label)
                    .children(selected.input.label),
                  Input(h, {
                    element: model.focusCustom
                      ? select.finalFocus(h.input)
                      : h.input,
                    props: {
                      value: p.value?.customValue ?? "",
                      disabled: p.disabled,
                    },
                    class: p.inputClassName,
                    onUpdate: ({ value }) => Message.Edited({ text: value }),
                  }).attrs({
                    ...aria,
                    id: customId,
                    name:
                      p.customName ?? (p.name ? `${p.name}Custom` : undefined),
                    readonly: p.readOnly ? "" : undefined,
                    required: selected.input.required ? "" : undefined,
                    maxlength: selected.input.maxLength?.toString(),
                    placeholder: selected.input.placeholder,
                    "data-component": "select-with-custom-input-text",
                  }),
                ),
            p.description &&
              h.p
                .attr("id", descriptionId)
                .class(selectWithCustomInputClasses.hint)
                .children(p.description),
            p.error &&
              h.p
                .attrs({ id: errorId, role: "alert" })
                .class(selectWithCustomInputClasses.error)
                .children(p.error),
          ),
    });
  },
});
