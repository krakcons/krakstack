import type { Html } from "effect/ui/html";
import {
  SelectWithCustomInput,
  type SelectWithCustomInputValue,
} from "@krak-stack/registry/select-with-custom-input/html";

export const chooseReason = <Msg>(
  h: Html.H<Msg>,
  value: SelectWithCustomInputValue | null,
  change: (value: SelectWithCustomInputValue | null) => Msg,
) =>
  SelectWithCustomInput(h, {
    props: {
      value,
      label: "Reason",
      name: "reason",
      options: [
        { value: "billing", label: "Billing" },
        {
          value: "other",
          label: "Other",
          input: { label: "Your reason", required: true, maxLength: 80 },
        },
      ],
    },
    onEmit: (event) => change(event.value),
  });
