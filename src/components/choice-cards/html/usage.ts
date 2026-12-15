import type { Html } from "effect/ui/html";
import { Mail, MessageSquare } from "lucide";
import { ChoiceCards } from "@krak-stack/registry/choice-cards/html";

export const chooseChannel = <Msg>(
  h: Html.H<Msg>,
  value: string | null,
  change: (value: string) => Msg,
) =>
  ChoiceCards(h, {
    props: {
      mode: "single",
      name: "contact",
      label: "Contact method",
      value,
      required: true,
      options: [
        { value: "email", label: "Email", icon: Mail },
        { value: "message", label: "Message", icon: MessageSquare },
      ],
    },
    onEmit: (event) =>
      event._tag === "SingleChanged" ? change(event.value) : undefined,
  });
