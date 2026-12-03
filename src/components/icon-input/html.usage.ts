import type { Html } from "effect/ui/html";
import { IconInput } from "@krak-stack/registry/icon-input/html";

export const chooseIcon = <Msg>(
  h: Html.H<Msg>,
  value: string,
  change: (value: string) => Msg,
) =>
  IconInput(h, {
    props: { value, collection: "lucide" },
    onEmit: (event) => change(event.value),
  });
