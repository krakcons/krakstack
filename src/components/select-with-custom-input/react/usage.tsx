import { useState } from "react";
import {
  SelectWithCustomInput,
  type SelectWithCustomInputValue,
} from "@krak-stack/registry/select-with-custom-input/react";

export const ContactReason = () => {
  const [choice, setChoice] = useState<SelectWithCustomInputValue | null>(null);
  return (
    <SelectWithCustomInput
      label="Reason for contacting us"
      name="reason"
      value={choice}
      onValueChange={setChoice}
      options={[
        { value: "support", label: "Support" },
        {
          value: "other",
          label: "Other",
          input: {
            label: "Describe the reason",
            required: true,
            maxLength: 200,
          },
        },
      ]}
    />
  );
};
