import type { SessionsTableProps } from "./schema";

export const sessionsPreview = (locale: string): SessionsTableProps => ({
  label: "Sessions",
  locale,
  sessions: [
    {
      id: "visit-01",
      hostname: null,
      browser: "Firefox",
      os: null,
      device: null,
      screen: null,
      language: locale,
      country: "CA",
      region: null,
      city: locale === "fr" ? "Montréal" : "Montreal",
      firstAt: new Date("2026-12-12T12:00:00Z"),
      lastAt: new Date("2026-12-12T12:09:00Z"),
      visits: 1,
      views: 2,
    },
  ],
});
