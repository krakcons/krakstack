import type { Html } from "effect/ui/html";
import { TimezoneSelect } from "@krak-stack/registry/timezone-select/html";

export const chooseTimezone = <Msg>(
  h: Html.H<Msg>,
  value: string | null,
  change: (value: string | null) => Msg,
) =>
  TimezoneSelect(h, {
    props: {
      value,
      name: "timezone",
      continent: "all",
      comparisonTimeZone: "UTC",
    },
    onEmit: (event) => change(event.value),
  });
