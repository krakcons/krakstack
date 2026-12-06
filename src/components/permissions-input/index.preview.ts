import { m } from "@/paraglide/messages";
import type { PermissionsInputChange } from "./index";
import type { PermissionsInputProps } from "./schema";

export const initialSelection: PermissionsInputProps["selected"] = {
  "documents:read": true,
  "reports:read": true,
};

export const example = (
  selected: PermissionsInputProps["selected"],
): PermissionsInputProps => ({
  title: m.permissions_input_title(),
  selectAllLabel: m.permissions_input_select_all(),
  clearAllLabel: m.permissions_input_clear_all(),
  groups: [
    {
      id: "documents",
      label: m.permissions_input_group(),
      options: [
        { id: "documents:read", label: m.permissions_input_read() },
        { id: "documents:create", label: m.permissions_input_create() },
        { id: "documents:edit", label: m.permissions_input_edit() },
        { id: "documents:delete", label: m.permissions_input_delete() },
      ],
    },
    {
      id: "reports",
      label: m.permissions_input_reports(),
      options: [
        { id: "reports:read", label: m.permissions_input_read_reports() },
        { id: "reports:export", label: m.permissions_input_export_reports() },
      ],
    },
    {
      id: "team",
      label: m.permissions_input_team(),
      options: [
        { id: "team:read", label: m.permissions_input_read_team() },
        { id: "team:invite", label: m.permissions_input_invite_team() },
      ],
    },
  ],
  selected,
});

export const applyChange = (
  selected: PermissionsInputProps["selected"],
  { ids, checked }: PermissionsInputChange,
) => ({
  ...selected,
  ...Object.fromEntries(ids.map((id) => [id, checked])),
});
