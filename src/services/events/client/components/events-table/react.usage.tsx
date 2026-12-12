import { EventsTable } from "@krak-stack/registry/events/events-table/react";
import type { Redacted } from "effect";

export const EventList = ({
  scopeKey,
  openSession,
}: {
  scopeKey: Redacted.Redacted<string>;
  openSession: (sessionId: string) => void;
}) => (
  <EventsTable
    scopeKey={scopeKey}
    messages={{ en: { title: "Activity events" } }}
    onOpenSession={openSession}
  />
);
