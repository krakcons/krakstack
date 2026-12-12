import type { EventsTableProps } from "./schema";

export const eventsPreview = (locale: string): EventsTableProps => ({
  label: locale === "fr" ? "Événements" : "Events",
  locale,
  names: [
    { value: "pageview", label: locale === "fr" ? "Page vue" : "Page view" },
  ],
  events: [
    {
      id: "preview-event",
      name: "pageview",
      sessionId: "visit-01",
      urlPath: "/help",
      createdAt: new Date("2026-12-12T12:00:00Z"),
      properties: { path: "/help" },
    },
  ],
});
