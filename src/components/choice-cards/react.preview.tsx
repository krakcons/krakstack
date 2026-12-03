import { useState } from "react";
import { Mail, MessageSquare } from "lucide-react";
import { ChoiceCards } from "./react";
import { m } from "@/paraglide/messages";

import { channelOptions, initialChannel } from "./index.preview";

export const Preview = () => {
  const [single, setSingle] = useState<string | null>(initialChannel);
  const [multiple, setMultiple] = useState<string[]>([initialChannel]);
  const options = channelOptions().map((option) => ({
    ...option,
    icon: option.icon === "mail" ? <Mail /> : <MessageSquare />,
  }));
  return (
    <div className="grid gap-8">
      <ChoiceCards
        mode="single"
        name="primary-channel"
        label={m.new_components_primary_channel()}
        options={options}
        value={single}
        onValueChange={setSingle}
      />
      <ChoiceCards
        mode="multiple"
        name="channels"
        label={m.new_components_channels()}
        options={options}
        value={multiple}
        onValueChange={setMultiple}
      />
    </div>
  );
};
