import { EventsTable } from "@krak-stack/registry/events/events-table/html";
import type { Html } from "effect/ui/html";
import type { Redacted } from "effect";

// Install eventsBrowserQueryLayer at the app root.
export const eventList = (
  h: Html.H<never>,
  scopeKey: Redacted.Redacted<string>,
) =>
  EventsTable(h, {
    props: {
      scopeKey,
    },
  });
