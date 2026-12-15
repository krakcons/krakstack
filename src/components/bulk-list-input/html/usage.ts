import { Redacted } from "effect";
import type { Html } from "effect/ui/html";
import { BulkListInput } from "@krak-stack/registry/bulk-list-input/html";

export const recipientList = <Msg>(
  h: Html.H<Msg>,
  value: string,
  change: (value: string) => Msg,
  selected: (files: readonly File[]) => Msg,
) =>
  BulkListInput(h, {
    props: {
      id: "recipients",
      label: "Recipients",
      value,
      rows: 4,
      files: { accept: ".txt", label: "Import a list" },
    },
    onEmit: (event) =>
      event._tag === "ValueChanged"
        ? change(event.value)
        : selected(Redacted.value(event.files)),
  });
