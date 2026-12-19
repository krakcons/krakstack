import { Option, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  ColumnFilter,
  TextFilterOperator,
  FilterButtonPropsSchema,
  FilterDraftSchema,
  FilterField,
  type FilterLabels,
} from "./schema";

export const filterMessages = (locale = "en"): FilterLabels =>
  locale.toLowerCase().startsWith("fr")
    ? {
        filters: "Filtres",
        filtersClear: "Réinitialiser",
        filterApplied: "Filtre appliqué",
        filtersActive: "Filtres actifs",
        filter: "Rechercher",
        filterOperator: "Opérateur",
        filterContains: "Contient",
        filterEquals: "Est égal à",
        filterStartsWith: "Commence par",
        filterEndsWith: "Se termine par",
        filterValue: "Valeur",
        filterMin: "Minimum",
        filterMax: "Maximum",
        filterFrom: "Du",
        filterTo: "Au",
        filterTrue: "Oui",
        filterFalse: "Non",
        filterApply: "Appliquer",
        filterClear: "Effacer",
        filterInvalid: "Saisissez un filtre valide.",
        empty: "Aucune option",
      }
    : {
        filters: "Filters",
        filtersClear: "Reset",
        filterApplied: "Filter applied",
        filtersActive: "Filters active",
        filter: "Search",
        filterOperator: "Operator",
        filterContains: "Contains",
        filterEquals: "Equals",
        filterStartsWith: "Starts with",
        filterEndsWith: "Ends with",
        filterValue: "Value",
        filterMin: "Minimum",
        filterMax: "Maximum",
        filterFrom: "From",
        filterTo: "To",
        filterTrue: "Yes",
        filterFalse: "No",
        filterApply: "Apply",
        filterClear: "Clear",
        filterInvalid: "Enter a valid filter.",
        empty: "No options",
      };

export const filterDraft = (
  id: string,
  current?: ColumnFilter,
): typeof FilterDraftSchema.Type => ({
  id,
  primary:
    current?.kind === "text" || current?.kind === "boolean"
      ? String(current.value)
      : current?.kind === "number"
        ? String(current.min ?? "")
        : current?.kind === "date"
          ? (current.from ?? "")
          : "",
  secondary:
    current?.kind === "number"
      ? String(current.max ?? "")
      : current?.kind === "date"
        ? (current.to ?? "")
        : "",
  operator: current?.kind === "text" ? current.operator : "contains",
  values: current?.kind === "values" ? current.values : [],
});

export const activeFieldFilters = (
  fields: readonly FilterField[],
  filters: readonly ColumnFilter[],
) =>
  filters.filter(({ id, kind }) =>
    fields.some((field) => field.id === id && field.kind === kind),
  );

export const filterOperators = (labels: FilterLabels) =>
  [
    { value: "contains", label: labels.filterContains },
    { value: "equals", label: labels.filterEquals },
    { value: "startsWith", label: labels.filterStartsWith },
    { value: "endsWith", label: labels.filterEndsWith },
  ] as const;

const decodeFilter = Schema.decodeUnknownOption(ColumnFilter);
const decodeBound = Schema.decodeOption(Schema.FiniteFromString);

export const parseFilterDraft = (
  kind: ColumnFilter["kind"],
  { id, primary, secondary, operator, values }: typeof FilterDraftSchema.Type,
): Option.Option<ColumnFilter> => {
  switch (kind) {
    case "number": {
      const min = primary.trim()
        ? decodeBound(primary)
        : Option.some(undefined);
      const max = secondary.trim()
        ? decodeBound(secondary)
        : Option.some(undefined);
      return Option.isNone(min) || Option.isNone(max)
        ? Option.none()
        : decodeFilter({ id, kind, min: min.value, max: max.value });
    }
    case "boolean":
      return decodeFilter({
        id,
        kind,
        value:
          primary === "true" ? true : primary === "false" ? false : undefined,
      });
    case "values":
      return decodeFilter({ id, kind, values });
    case "date":
      return decodeFilter({
        id,
        kind,
        from: primary || undefined,
        to: secondary || undefined,
      });
    case "text":
      return decodeFilter({ id, kind, operator, value: primary.trim() });
  }
};

export const FilterEvents = UiSchema.TaggedEnum({
  Changed: { id: Schema.String, filter: Schema.NullOr(ColumnFilter) },
  Cleared: {},
}).annotate({ identifier: "FilterEvents" });

export const FilterMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  FieldOpened: { id: Schema.String },
  FieldClosed: { id: Schema.String },
  SelectionChanged: { id: Schema.String, filter: Schema.NullOr(ColumnFilter) },
  ClearAll: {},
}).annotate({ identifier: "FilterMessage" });

export const filterButtonOptions = {
  name: "FilterButton",
  props: FilterButtonPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    field: Schema.NullOr(Schema.String),
  }),
  message: FilterMessage,
  events: FilterEvents,
  restore: false,
} as const;

type FilterButtonModel = typeof filterButtonOptions.model.Type;
type FilterButtonMessage = typeof FilterMessage.Type;
type FilterButtonEvent = typeof FilterEvents.Type;
const updateFilterButton: (
  $: Component.Update<
    FilterButtonModel,
    FilterButtonMessage,
    FilterButtonEvent,
    typeof FilterButtonPropsSchema.Type
  >,
  message: FilterButtonMessage,
) =>
  | FilterButtonModel
  | Component.Step<FilterButtonModel, FilterButtonMessage, FilterButtonEvent> =
  Component.define(filterButtonOptions).update({
    Opened: ($) => $.evolve({ open: true }),
    Closed: ($) => $.evolve({ open: false, field: null }),
    FieldOpened: ($, { id }) => $.evolve({ field: id }),
    FieldClosed: ($, { id }) =>
      $.model.field === id ? $.evolve({ field: null }) : $.model,
    SelectionChanged: ($, { id, filter }) =>
      $.set($.model).emit(FilterEvents.Changed({ id, filter })),
    ClearAll: ($) =>
      $.evolve({ open: false, field: null }).emit(FilterEvents.Cleared()),
  });

export const filterButtonBehaviours = {
  init: () => ({ open: false, field: null }),
  update: updateFilterButton,
};

export const FilterEditorMessage = UiSchema.TaggedEnum({
  InputChanged: {
    field: Schema.Literals(["primary", "secondary"]),
    value: Schema.String,
  },
  OperatorChanged: { operator: TextFilterOperator },
  OperatorMenuChanged: { open: Schema.Boolean },
  Applied: {},
  Cleared: {},
}).annotate({ identifier: "FilterEditorMessage" });

export const filterEditorOptions = {
  name: "FilterEditor",
  props: Schema.Struct({
    labels: FilterButtonPropsSchema.fields.labels,
    locale: FilterButtonPropsSchema.fields.locale,
    field: FilterField,
    current: Schema.optional(ColumnFilter),
  }),
  model: Schema.Struct({
    draft: FilterDraftSchema,
    invalid: Schema.Boolean,
    operatorOpen: Schema.Boolean,
  }),
  message: FilterEditorMessage,
  events: FilterEvents,
  restore: false,
} as const;

type FilterEditorModel = typeof filterEditorOptions.model.Type;
type FilterEditorMsg = typeof FilterEditorMessage.Type;
const updateFilterEditor: (
  $: Component.Update<
    FilterEditorModel,
    FilterEditorMsg,
    FilterButtonEvent,
    typeof filterEditorOptions.props.Type
  >,
  message: FilterEditorMsg,
) =>
  | FilterEditorModel
  | Component.Step<FilterEditorModel, FilterEditorMsg, FilterButtonEvent> =
  Component.define(filterEditorOptions).update({
    InputChanged: ($, { field, value }) =>
      $.evolve({ draft: { ...$.model.draft, [field]: value }, invalid: false }),
    OperatorChanged: ($, { operator }) =>
      $.evolve({
        draft: { ...$.model.draft, operator },
        invalid: false,
        operatorOpen: false,
      }),
    OperatorMenuChanged: ($, { open }) => $.evolve({ operatorOpen: open }),
    Applied: ($) => {
      const { draft } = $.model;
      const filter = parseFilterDraft($.props.field.kind, draft);
      return Option.isSome(filter)
        ? $.evolve({ invalid: false }).emit(
            FilterEvents.Changed({ id: draft.id, filter: filter.value }),
          )
        : $.evolve({ invalid: true });
    },
    Cleared: ($) => {
      const { draft } = $.model;
      return $.evolve({
        draft: { ...draft, primary: "", secondary: "" },
        invalid: false,
      }).emit(FilterEvents.Changed({ id: draft.id, filter: null }));
    },
  });

export const filterEditorBehaviours = {
  init: Component.define(filterEditorOptions).init(
    ({ props: { field, current } }) => ({
      draft: filterDraft(field.id, current),
      invalid: false,
      operatorOpen: false,
    }),
  ),
  update: updateFilterEditor,
};

export const toggleFilterValue = (
  id: string,
  values: readonly string[],
  value: string,
): ColumnFilter | null => {
  const next = values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
  return Option.getOrNull(decodeFilter({ id, kind: "values", values: next }));
};

export type FilterChoice = {
  readonly key: string;
  readonly label: string;
  readonly checked?: boolean;
  readonly count?: number | undefined;
  readonly filter: ColumnFilter | null;
};

export const filterChoices = (
  field: FilterField,
  current: ColumnFilter | undefined,
  labels: Pick<FilterLabels, "filterTrue" | "filterFalse">,
): readonly FilterChoice[] => {
  const { id, kind } = field;
  if (kind === "boolean") {
    return [true, false].map((value) => ({
      key: String(value),
      label: value
        ? (field.trueLabel ?? labels.filterTrue)
        : (field.falseLabel ?? labels.filterFalse),
      checked: current?.kind === "boolean" && current.value === value,
      filter: { id, kind, value },
    }));
  }
  const selected: readonly string[] =
    current?.kind === "values" ? current.values : [];
  return (field.options ?? []).map(({ value, label, count }) => ({
    key: `option:${value}`,
    label,
    count,
    checked: selected.includes(value),
    filter: toggleFilterValue(id, selected, value),
  }));
};
