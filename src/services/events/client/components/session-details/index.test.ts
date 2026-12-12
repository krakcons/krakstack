import { expect, it } from "@effect/vitest";
import { sessionDetails } from "./index";
import { sessionDetailsPreview } from "./index.preview";

it("shows page views as timeline events and preserves host formatting", () => {
  const detail = sessionDetailsPreview("en");
  const { table } = sessionDetails(
    {
      ...detail,
      names: [{ value: "pageview", label: "Page opened" }],
      dataById: { "server:2": [{ value: "results", label: "3 matches" }] },
    },
    "en",
  );

  expect(table.showSession).toBe(false);
  expect(table.events.map(({ name }) => name)).toEqual(["pageview", "search"]);
  expect(table.names).toEqual([{ value: "pageview", label: "Page opened" }]);
  expect(table.dataById["browser:1"]).toEqual([
    { value: "activity:path", label: "Path: /help" },
    { value: "activity:referrer", label: "Referrer: example.org" },
  ]);
  expect(table.dataById["server:2"]?.map(({ label }) => label)).toEqual([
    "3 matches",
    "Path: /help",
  ]);
});
