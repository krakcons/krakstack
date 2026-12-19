import * as m from "@/paraglide/messages";
import type { Locale } from "@/paraglide/runtime";
import type { ViewAction, ViewButtonProps, ViewSettings } from "./schema";

export const initialView: ViewSettings = {
  view: "list",
  sort: [{ id: "name", direction: "asc" }],
  grouping: [],
  visibility: {},
};

export const viewPreviewExamples = (locale: Locale) => [
  {
    key: "label",
    label: m.button_demo_with_label({}, { locale }),
    iconOnly: false,
  },
  {
    key: "icon",
    label: m.button_demo_icon_only({}, { locale }),
    iconOnly: true,
  },
];

export const viewPreviewProps = (
  locale: Locale,
  value: ViewSettings,
  iconOnly: boolean,
): ViewButtonProps => {
  const name = { id: "name", label: m.view_button_demo_name({}, { locale }) };
  const priority = {
    id: "priority",
    label: m.view_button_demo_priority({}, { locale }),
  };
  const status = {
    id: "status",
    label: m.view_button_demo_status({}, { locale }),
  };
  return {
    locale,
    value,
    iconOnly,
    layouts: [
      { id: "list", label: m.view_button_demo_list({}, { locale }) },
      { id: "gallery", label: m.view_button_demo_gallery({}, { locale }) },
    ],
    sortFields: [name, priority],
    groupFields: [status, priority],
    visibleFields: [name, status, priority],
  };
};

export const updatePreviewView = (
  view: ViewSettings,
  action: ViewAction,
): ViewSettings => {
  switch (action._tag) {
    case "Layout":
      return { ...view, view: action.view };
    case "Sort":
      return {
        ...view,
        sort:
          action.direction === null
            ? []
            : [{ id: action.id, direction: action.direction }],
      };
    case "Group":
      return {
        ...view,
        grouping: view.grouping.includes(action.id)
          ? view.grouping.filter((id) => id !== action.id)
          : [...view.grouping, action.id],
      };
    case "Visibility":
      return {
        ...view,
        visibility: { ...view.visibility, [action.id]: action.visible },
      };
    case "Reset":
      return { view: initialView.view, grouping: [], visibility: {} };
  }
};
