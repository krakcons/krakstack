import { m } from "@/paraglide/messages";

export const initialChannel = "email";
export const channelOptions = () =>
  [
    {
      value: "email",
      label: m.new_components_email(),
      description: m.new_components_email_description(),
      icon: "mail",
    },
    {
      value: "message",
      label: m.new_components_message(),
      description: m.new_components_message_description(),
      icon: "message",
    },
  ] as const;
