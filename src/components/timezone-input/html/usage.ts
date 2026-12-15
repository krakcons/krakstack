import type { Html } from "effect/ui/html";
import { TimezoneInput } from "@krak-stack/registry/timezone-input/html";

export const chooseTimezone = <Msg>(
  h: Html.H<Msg>,
  value: string | null,
  change: (value: string | null) => Msg,
) =>
  TimezoneInput(h, {
    props: {
      value,
      name: "timezone",
      continent: "all",
      comparisonTimeZone: "UTC",
    },
    onEmit: (event) => change(event.value),
  });
