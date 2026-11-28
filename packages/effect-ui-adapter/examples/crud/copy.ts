import { m } from "../../dist/paraglide/messages.js";

export const taskCopy = (locale: "en" | "fr") => {
  const options = { locale };
  return {
    title: m.adapter_crud_title({}, options),
    description: m.adapter_crud_description({}, options),
    inspector: {
      label: m.adapter_crud_devtools({}, options),
      native: m.adapter_crud_inspect_native({}, options),
      react: m.adapter_crud_inspect_react({}, options),
    },
    label: m.adapter_crud_name({}, options),
    add: m.adapter_crud_save({}, options),
    remove: m.adapter_crud_remove({}, options),
    complete: m.adapter_crud_complete({}, options),
    reopen: m.adapter_crud_reopen({}, options),
    loading: m.adapter_crud_loading({}, options),
    empty: m.adapter_crud_empty({}, options),
    failed: m.adapter_crud_failed({}, options),
    invalid: m.adapter_crud_invalid({}, options),
  };
};
