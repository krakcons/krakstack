import { SessionsTable } from "@krak-stack/registry/events/sessions-table/html";
import type { Html } from "effect/ui/html";
import type { Redacted } from "effect";

// Install eventsBrowserQueryLayer at the app root.
export const sessionList = (
  h: Html.H<never>,
  scopeKey: Redacted.Redacted<string>,
) =>
  SessionsTable(h, {
    props: {
      scopeKey,
    },
  });
