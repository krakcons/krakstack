import type { SessionDetailsProps } from "./schema";

export const sessionDetailsPreview = (locale: string): SessionDetailsProps => {
  const firstAt = new Date("2026-12-12T12:00:00Z");
  const lastAt = new Date("2026-12-12T12:04:32Z");
  return {
    locale,
    session: {
      id: "visit-01",
      distinctId: null,
      browser: "Firefox",
      os: "macOS",
      device: null,
      screen: null,
      language: locale,
      country: "CA",
      region: "QC",
      city: "Montréal",
      firstAt,
      lastAt,
      visits: 1,
      views: 1,
      events: 1,
      totalTime: 272,
    },
    names: [
      { value: "search", label: locale === "fr" ? "Recherche" : "Search" },
    ],
    activity: [
      {
        id: "browser:1",
        visitId: "visit-01",
        type: "pageview",
        name: null,
        urlPath: "/help",
        urlQuery: null,
        referrerDomain: "example.org",
        createdAt: firstAt,
        properties: {},
      },
      {
        id: "server:2",
        visitId: "visit-01",
        type: "search",
        name: "search",
        urlPath: "/help",
        urlQuery: null,
        referrerDomain: null,
        createdAt: lastAt,
        properties: { results: 3 },
      },
    ],
  };
};
