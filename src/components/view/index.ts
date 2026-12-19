import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  ViewAction,
  ViewButtonPropsSchema,
  type ViewButtonProps,
  type ViewLabels,
} from "./schema";

export const viewMessages = (locale = "en"): ViewLabels =>
  locale.toLowerCase().startsWith("fr")
    ? {
        view: "Affichage",
        display: "Disposition",
        active: "Réglages d’affichage actifs",
        sortBy: "Tri",
        sortAsc: "Croissant",
        sortDesc: "Décroissant",
        sortClear: "Effacer le tri",
        groupBy: "Regroupement",
        visibleFields: "Colonnes",
        reset: "Réinitialiser",
      }
    : {
        view: "View",
        display: "Display",
        active: "View settings active",
        sortBy: "Sorting",
        sortAsc: "Ascending",
        sortDesc: "Descending",
        sortClear: "Clear sort",
        groupBy: "Grouping",
        visibleFields: "Columns",
        reset: "Reset",
      };

export const ViewMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  SubmenuOpened: { id: Schema.String },
  SubmenuClosed: { id: Schema.String },
  Picked: { action: ViewAction },
}).annotate({ identifier: "ViewMessage" });

export const ViewEvents = UiSchema.TaggedEnum({
  Changed: { action: ViewAction },
}).annotate({ identifier: "ViewEvents" });

export const viewButtonOptions = {
  name: "ViewButton",
  props: ViewButtonPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    submenu: Schema.NullOr(Schema.String),
  }),
  message: ViewMessage,
  events: ViewEvents,
  restore: false,
} as const;

type ViewModel = typeof viewButtonOptions.model.Type;
type ViewMsg = typeof ViewMessage.Type;
type ViewEvent = typeof ViewEvents.Type;
const updateView: (
  $: Component.Update<
    ViewModel,
    ViewMsg,
    ViewEvent,
    typeof ViewButtonPropsSchema.Type
  >,
  message: ViewMsg,
) => ViewModel | Component.Step<ViewModel, ViewMsg, ViewEvent> =
  Component.define(viewButtonOptions).update({
    Opened: ($) => $.evolve({ open: true }),
    Closed: ($) => $.evolve({ open: false, submenu: null }),
    SubmenuOpened: ($, { id }) => $.evolve({ submenu: id }),
    SubmenuClosed: ($, { id }) =>
      $.model.submenu === id ? $.evolve({ submenu: null }) : $.model,
    Picked: ($, { action }) =>
      $.set(
        action._tag === "Reset" ? { open: false, submenu: null } : $.model,
      ).emit(ViewEvents.Changed({ action })),
  });

export const viewButtonBehaviours = {
  init: () => ({ open: false, submenu: null }),
  update: updateView,
};

export const hasActiveView = ({ value, layouts }: ViewButtonProps) =>
  !!value.sort?.length ||
  value.grouping.length > 0 ||
  Object.values(value.visibility).includes(false) ||
  (!!layouts?.length && layouts[0]?.id !== value.view);

type ViewIcon = "rows" | "gallery" | "asc" | "desc" | "clear";

export type ViewItem = {
  readonly id: string;
  readonly name: string;
  readonly icon?: ViewIcon | undefined;
  readonly checked?: boolean;
  readonly radio?: boolean;
  readonly separatorBefore?: boolean;
  readonly action: ViewAction;
};

export type ViewEntry =
  | ViewItem
  | {
      readonly id: string;
      readonly name: string;
      readonly icon?: ViewIcon | undefined;
      readonly children: readonly ViewItem[];
    };

type ViewSection = {
  readonly id: "display" | "sort" | "group" | "visibility";
  readonly label: string;
  readonly entries: readonly ViewEntry[];
};

export const viewSections = ({
  value,
  layouts,
  sortFields,
  groupFields,
  visibleFields,
  labels,
}: ViewButtonProps & { labels: ViewLabels }): readonly ViewSection[] => {
  const layoutEntries = (layouts ?? []).map(({ id, label }): ViewItem => ({
    id: `layout:${id}`,
    name: label,
    icon:
      id === "list" || id === "table"
        ? "rows"
        : id === "gallery"
          ? "gallery"
          : undefined,
    checked: value.view === id,
    radio: true,
    action: { _tag: "Layout", view: id },
  }));
  const groupEntries = (groupFields ?? []).map(({ id, label }): ViewItem => ({
    id: `group:${id}`,
    name: label,
    checked: value.grouping.includes(id),
    action: { _tag: "Group", id },
  }));
  const visibilityEntries = (visibleFields ?? []).map(
    ({ id, label }): ViewItem => {
      const checked = value.visibility[id] !== false;
      return {
        id: `visibility:${id}`,
        name: label,
        checked,
        action: { _tag: "Visibility", id, visible: !checked },
      };
    },
  );
  const sortEntries = (sortFields ?? []).map(({ id, label }): ViewEntry => {
    const direction = value.sort?.find((sort) => sort.id === id)?.direction;
    const children: ViewItem[] = [
      {
        id: "asc",
        name: labels.sortAsc,
        icon: "asc",
        action: { _tag: "Sort", id, direction: "asc" },
      },
      {
        id: "desc",
        name: labels.sortDesc,
        icon: "desc",
        action: { _tag: "Sort", id, direction: "desc" },
      },
    ];
    if (direction) {
      children.push({
        id: "clear",
        name: labels.sortClear,
        icon: "clear",
        separatorBefore: true,
        action: { _tag: "Sort", id, direction: null },
      });
    }
    return { id: `sort:${id}`, name: label, icon: direction, children };
  });
  const sections: readonly ViewSection[] = [
    { id: "display", label: labels.display, entries: layoutEntries },
    { id: "sort", label: labels.sortBy, entries: sortEntries },
    { id: "group", label: labels.groupBy, entries: groupEntries },
    {
      id: "visibility",
      label: labels.visibleFields,
      entries: visibilityEntries,
    },
  ];
  return sections.filter(({ entries }) => entries.length > 0);
};
