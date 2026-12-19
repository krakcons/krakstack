import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Menu, Select } from "effect/ui/kit";
import { Button } from "@/components/effectcn/button";
import { Input } from "@/components/effectcn/input";
import {
  MenuCheckboxItem,
  MenuItem,
  MenuPopup,
  MenuPositioner,
  MenuRadioItem,
  MenuSeparator,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/effectcn/menu";
import { MenubarTrigger } from "@/components/effectcn/menubar";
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
import { ListFilter, RotateCcw } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  filterButtonBehaviours,
  filterButtonOptions,
  filterEditorBehaviours,
  filterEditorOptions,
  FilterEditorMessage as Edit,
  FilterMessage as Message,
  filterMessages,
  activeFieldFilters,
  filterChoices,
  type FilterChoice,
  filterOperators,
} from "../index";
import { TextFilterOperator } from "../schema";

export { FilterSchema } from "../schema";
export type { FilterField, FilterLabels } from "../schema";

const propsSchema = Schema.Struct({
  ...filterButtonOptions.props.fields,
  customTrigger: Schema.optionalKey(Schema.Boolean),
  triggerClassName: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "HtmlFilterButtonProps" });
export type FilterButtonProps = typeof propsSchema.Type;

const isOperator = Schema.is(TextFilterOperator);

export const FilterEditor = Html.component(filterEditorOptions).make({
  ...filterEditorBehaviours,
  view: (h, { draft, invalid, operatorOpen }) => {
    const labels = { ...filterMessages(h.props.locale), ...h.props.labels };
    const { kind } = h.props.field;
    const type = kind === "number" || kind === "date" ? kind : "text";
    const operators = filterOperators(labels);
    const input = (field: "primary" | "secondary", label: string) =>
      h.label.class("grid gap-1 text-sm").children(
        label,
        Input(h, {
          element: h.input.attrs({
            type,
            step: type === "number" ? "any" : undefined,
            "aria-invalid": invalid ? "true" : undefined,
          }),
          props: { value: draft[field] },
          onUpdate: ({ value }) => Edit.InputChanged({ field, value }),
        }).on("keydown", ({ key }) =>
          key === "Enter" ? Edit.Applied() : undefined,
        ),
      );
    return h.div.class("grid w-64 max-w-[80vw] gap-2 p-2").children(
      kind === "text" &&
        Select(h, {
          props: {
            open: operatorOpen,
            items: operators,
            value: draft.operator,
            alignItemWithTrigger: false,
          },
          onEmit: {
            RequestedOpen: () => Edit.OperatorMenuChanged({ open: true }),
            RequestedClose: () => Edit.OperatorMenuChanged({ open: false }),
            Picked: ({ value }) =>
              isOperator(value)
                ? Edit.OperatorChanged({ operator: value })
                : undefined,
            Settled: () => undefined,
          },
          view: (select) =>
            h.div
              .class("grid gap-1")
              .children(
                SelectLabel(h, select, { class: "mb-0" }).children(
                  labels.filterOperator,
                ),
                SelectTrigger(h, select, { class: "w-full min-w-0" }).children(
                  SelectValue(h, select),
                  SelectIcon(h, select),
                ),
                SelectPositioner(h, select).children(
                  SelectPopup(h, select, { size: "sm" }).children(
                    SelectList(h, select).children(
                      operators.map(({ value, label }) =>
                        SelectItem(h, select, { value }).children(
                          SelectItemText(h, select).children(label),
                          SelectItemIndicator(h, select, { value }),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
        }),
      input(
        "primary",
        kind === "text"
          ? labels.filterValue
          : kind === "date"
            ? labels.filterFrom
            : labels.filterMin,
      ),
      kind !== "text" &&
        input(
          "secondary",
          kind === "date" ? labels.filterTo : labels.filterMax,
        ),
      invalid &&
        h.p
          .attr("role", "alert")
          .class("text-destructive text-sm")
          .children(labels.filterInvalid),
      h.div.class("flex flex-wrap gap-2").children(
        Button(h, { size: "sm", onPress: Edit.Applied() }).children(
          labels.filterApply,
        ),
        Button(h, {
          size: "sm",
          variant: "outline",
          onPress: Edit.Cleared(),
        }).children(labels.filterClear),
      ),
    );
  },
});

export const FilterButton = Html.component({
  ...filterButtonOptions,
  props: propsSchema,
  slots: ["trigger"],
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...filterButtonBehaviours,
  view: (h, model) => {
    const { fields, filters, inMenubar, iconOnly, hideLabelOnMobile } = h.props;
    if (!fields.length) return h.div.attr("hidden", "");
    const locale = h.props.locale ?? h.reads.localeConfig?.locale;
    const labels = { ...filterMessages(locale), ...h.props.labels };
    const active = activeFieldFilters(fields, filters);
    const triggerClass = cn(
      "relative",
      hideLabelOnMobile && "max-sm:size-9 max-sm:px-0",
      h.props.triggerClassName,
    );
    const clearKey = "clear";
    return Menu(h, {
      props: {
        open: model.open,
        modal: false,
        align: inMenubar || hideLabelOnMobile ? "end" : "start",
        locale,
        items: [
          ...fields.map(({ id, label }) => ({ value: `field:${id}`, label })),
          {
            value: clearKey,
            label: labels.reset ?? labels.filtersClear,
            disabled: !filters.length,
          },
        ],
      },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => Message.Closed(),
        Picked: ({ value }) =>
          value === clearKey ? Message.ClearAll() : undefined,
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined,
      },
      view: (menu) =>
        h.div.children(
          (inMenubar
            ? MenubarTrigger(h, menu, { class: triggerClass })
            : MenuTrigger(h, menu, {
                class: triggerClass,
                size: iconOnly ? "icon" : "default",
              })
          )
            .attr("aria-label", labels.filters)
            .attr("title", iconOnly ? labels.filters : undefined)
            .attr(
              "aria-description",
              active.length ? labels.filtersActive : undefined,
            )
            .children(
              h.props.customTrigger
                ? h.slots.trigger
                : [
                    ListFilter(h, { size: 16 }),
                    !iconOnly &&
                      h.span
                        .class(hideLabelOnMobile ? "hidden sm:inline" : "")
                        .children(labels.filters),
                  ],
              active.length > 0 &&
                h.span
                  .attr("aria-hidden", "true")
                  .class(
                    "bg-primary ring-background pointer-events-none absolute -end-px -top-px size-2 rounded-full ring-2",
                  ),
            ),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(
              h.div
                .class("px-2 py-1.5 text-xs font-medium text-muted-foreground")
                .children(labels.filters),
              MenuSeparator(h, menu),
              menu.list(h.div).children(
                fields.map((field) => {
                  const { id, kind } = field;
                  const current = active.find((filter) => filter.id === id);
                  const usesChoices = kind === "boolean" || kind === "values";
                  const items: readonly FilterChoice[] = usesChoices
                    ? [
                        ...filterChoices(field, current, labels),
                        {
                          key: clearKey,
                          label: labels.filterClear,
                          filter: null,
                        },
                      ]
                    : [];
                  return Menu(h, {
                    key: id,
                    props: {
                      parentItem: `field:${id}`,
                      open: model.open && model.field === id,
                      locale,
                      items: items.map(({ key, label, checked }) => ({
                        value: key,
                        label,
                        checked,
                      })),
                    },
                    onEmit: {
                      RequestedOpen: () => Message.FieldOpened({ id }),
                      RequestedClose: () => Message.FieldClosed({ id }),
                      Picked: ({ value }) => {
                        const item = items.find(({ key }) => key === value);
                        return (
                          item &&
                          Message.SelectionChanged({ id, filter: item.filter })
                        );
                      },
                      Highlighted: () => undefined,
                      RequestedQuery: () => undefined,
                      Settled: () => undefined,
                    },
                    view: (sub) =>
                      h.div.children(
                        MenuSubTrigger(h, menu, sub, { value: `field:${id}` })
                          .attr(
                            "aria-description",
                            current ? labels.filterApplied : undefined,
                          )
                          .children(
                            field.label,
                            current &&
                              ListFilter(h, {
                                size: 16,
                                className: "text-primary",
                              }),
                          ),
                        MenuPositioner(h, sub).children(
                          MenuPopup(h, sub).children(
                            !usesChoices &&
                              model.field === id &&
                              FilterEditor(h, {
                                key: id,
                                props: { field, current, labels },
                                onEmit: {
                                  Changed: ({ filter }) =>
                                    Message.SelectionChanged({ id, filter }),
                                  Cleared: () => undefined,
                                },
                              }),
                            sub.list(h.div).children(
                              items.map(({ key, label, count }) => {
                                const options = {
                                  value: key,
                                  closeOnClick: false,
                                };
                                if (key === clearKey)
                                  return h.div
                                    .key(key)
                                    .children(
                                      items.length > 1 && MenuSeparator(h, sub),
                                      MenuItem(h, sub, options).children(label),
                                    );
                                const part =
                                  kind === "boolean"
                                    ? MenuRadioItem(h, sub, options)
                                    : MenuCheckboxItem(h, sub, options);
                                return part.children(
                                  label,
                                  count !== undefined &&
                                    h.span
                                      .class("ms-auto text-muted-foreground")
                                      .children(String(count)),
                                );
                              }),
                            ),
                          ),
                        ),
                      ),
                  });
                }),
                MenuSeparator(h, menu),
                MenuItem(h, menu, { value: clearKey }).children(
                  RotateCcw(h, { size: 16 }),
                  labels.reset ?? labels.filtersClear,
                ),
              ),
            ),
          ),
        ),
    });
  },
});
