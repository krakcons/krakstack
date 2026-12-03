import { useState } from "react";
import { ChoiceCards } from "@krak-stack/registry/choice-cards/react";

export const NotificationChannel = () => {
  const [channel, setChannel] = useState<string | null>(null);
  return (
    <ChoiceCards
      mode="single"
      name="channel"
      label="Primary channel"
      options={[
        { value: "email", label: "Email" },
        { value: "app", label: "In-app messages" },
      ]}
      value={channel}
      onValueChange={setChannel}
      required
    />
  );
};
