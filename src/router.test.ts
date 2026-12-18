import { expect, it } from "@effect/vitest";
import { Option } from "effect";
import { SiteRoute } from "./router";

it("preserves legacy DataTable sorts and writes the current URL format", () => {
  const legacy = JSON.stringify([
    { id: "summary", direction: "desc" },
    { id: "status", direction: "asc" },
  ]);
  const route = Option.getOrThrow(
    SiteRoute.parse(
      `/en/docs/data-table?pageSize=20&sort=${encodeURIComponent(legacy)}`,
    ),
  );
  expect(route._tag).toBe("Article");
  if (route._tag !== "Article") return;
  expect(route.search.sort).toEqual([
    { id: "summary", direction: "desc" },
    { id: "status", direction: "asc" },
  ]);
  expect(SiteRoute.Article.href(route)).toBe(
    "/en/docs/data-table?pageSize=20&sort=-summary%2Cstatus",
  );
  expect(
    SiteRoute.parse("/en/docs/data-table?pageSize=20&sort=-summary,status"),
  ).toEqual(Option.some(route));
});

it("keeps files and API endpoints outside the client route table", () => {
  for (const path of [
    "/content/_registry/en/markdown.md",
    "/r/registry.json",
    "/api/docs",
  ]) {
    expect(SiteRoute.parse(path)).toEqual(Option.none());
  }
  expect(Option.getOrThrow(SiteRoute.parse("/fr/missing"))._tag).toBe(
    "NotFound",
  );
});
