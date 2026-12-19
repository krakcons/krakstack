import { describe, expect, it } from "@effect/vitest";
import { Schema } from "effect";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  stripSearchParams,
} from "@tanstack/react-router";
import { FilterSchema } from "@/components/filter-button/schema";
import { PaginationSchema } from "@/components/pagination/schema";
import { ViewSchema } from "@/components/view-button/schema";

import {
  PaginatedResponse,
  ColumnFilter,
  DEFAULT_PAGE_SIZE,
  ListQuery,
  Query,
  QueryStandard,
  SortParamFromString,
  SortParamsFromString,
} from "./query";

describe("Query", () => {
  it("composes filter, pagination, and sort without serializing presentation settings", () => {
    const filter = Schema.decodeUnknownSync(FilterSchema)({
      filters: [{ id: "active", kind: "boolean", value: true }],
    });
    const pagination = Schema.decodeUnknownSync(PaginationSchema)({
      pageSize: "25",
    });
    const view = Schema.decodeUnknownSync(ViewSchema)({
      view: "gallery",
      grouping: ["status"],
      visibility: { status: false },
      sort: [{ id: "name", direction: "desc" }],
    });
    const httpQuery = Schema.toCodecStringTree(ListQuery);

    expect(
      Schema.encodeSync(httpQuery)({ ...filter, ...pagination, ...view }),
    ).toEqual({
      pageSize: "25",
      filters: JSON.stringify(filter.filters),
      sort: "-name",
    });
  });

  it("round-trips typed filters through router, JSON, and HTTP codecs", async () => {
    const filters = Schema.decodeSync(Schema.Array(ColumnFilter))([
      {
        id: "learner.email",
        kind: "text",
        operator: "contains",
        value: "example.com",
      },
      { id: "score", kind: "number", min: 0, max: 10 },
      { id: "createdAt", kind: "date", from: "2026-01-01", to: "2026-01-31" },
      { id: "active", kind: "boolean", value: false },
      { id: "tags", kind: "values", values: ["one", "two"] },
    ]);
    const query = { page: 0, pageSize: 100, filters };
    expect(await QueryStandard["~standard"].validate({ filters })).toEqual({
      value: query,
    });
    for (const codec of [
      Query,
      Schema.toCodecJson(Query),
      Schema.toCodecStringTree(Query),
    ]) {
      const encoded = Schema.encodeSync(codec)(query);
      expect(Schema.decodeSync(codec)(encoded)).toEqual(query);
    }
    expect(Schema.encodeSync(Schema.toCodecStringTree(Query))(query)).toEqual({
      filters: JSON.stringify(filters),
    });
    expect(Schema.encodeSync(Schema.toCodecJson(Query))(query)).toEqual({
      filters,
    });
    expect(
      Schema.decodeSync(Schema.toCodecStringTree(Query))({
        filters: "[]",
      }),
    ).toEqual({ page: 0, pageSize: 100, filters: [] });
  });

  it("rejects malformed filters, nonfinite and reversed ranges, and invalid dates", () => {
    for (const filter of [
      { id: "name", kind: "text", operator: "invalid", value: "text" },
      { id: "score", kind: "number" },
      { id: "score", kind: "number", min: Infinity },
      { id: "score", kind: "number", min: "10" },
      { id: "score", kind: "number", min: 20, max: 10 },
      { id: "createdAt", kind: "date", from: "2026-02-30" },
      { id: "createdAt", kind: "date", from: "2026-02-01", to: "2026-01-01" },
      { id: "active", kind: "boolean", value: "false" },
      { id: "tags", kind: "values", values: [] },
    ])
      expect(() =>
        Schema.decodeUnknownSync(Query)({ filters: [filter] }),
      ).toThrow();
    expect(() =>
      Schema.decodeSync(Schema.toCodecStringTree(Query))({
        filters: "not-json",
      }),
    ).toThrow();
  });

  it("decodes numeric strings from legacy router redirects and encodes numbers", async () => {
    const input = { page: "0", pageSize: "10", globalFilter: "collection-1" };
    const decoded = { page: 0, pageSize: 10, globalFilter: "collection-1" };
    expect(await QueryStandard["~standard"].validate(input)).toEqual({
      value: decoded,
    });
    for (const codec of [Query, Schema.toCodecJson(Query)]) {
      expect(Schema.decodeSync(codec)(input)).toEqual(decoded);
      expect(Schema.encodeSync(codec)(decoded)).toEqual({
        pageSize: 10,
        globalFilter: "collection-1",
      });
      expect(Schema.encodeSync(codec)({ page: 2, pageSize: 25 })).toEqual({
        page: 2,
        pageSize: 25,
      });
    }
  });

  it("retains pagination validation for numeric string inputs", () => {
    for (const invalid of [
      { page: "-1" },
      { page: "1.5" },
      { page: "invalid" },
      { pageSize: "0" },
      { pageSize: "101" },
      { pageSize: "1.5" },
    ]) {
      expect(() => Schema.decodeSync(Query)(invalid)).toThrow();
    }
  });

  it("validates router sorting with default pagination", async () => {
    const sort = [{ id: "name", direction: "desc" }];
    expect(await QueryStandard["~standard"].validate({ sort })).toEqual({
      value: { page: 0, pageSize: 100, sort },
    });
  });

  it("rejects malformed HTTP sorting", () => {
    const codec = Schema.toCodecStringTree(Query);
    for (const sort of ["-", "name,-", "name:desc"]) {
      expect(() => Schema.decodeSync(codec)({ sort })).toThrow();
    }
  });

  it("preserves item codecs in paginated responses", () => {
    const codec = PaginatedResponse(
      Schema.Struct({ createdAt: Schema.DateFromString }),
    );
    const encoded = {
      data: [{ createdAt: "2026-09-18T00:00:00.000Z" }],
      meta: { page: 0, pageSize: 10, total: 1, pageCount: 1 },
    };
    const decoded = Schema.decodeSync(codec)(encoded);
    expect(decoded.data[0]?.createdAt).toEqual(
      new Date(encoded.data[0]!.createdAt),
    );
    expect(Schema.encodeSync(codec)(decoded)).toEqual(encoded);
  });

  it("round-trips structured sorting through HTTP query strings", () => {
    const codec = Schema.toCodecStringTree(Query);
    const query = {
      page: 2,
      pageSize: 25,
      sort: [
        { id: "name", direction: "desc" as const },
        { id: "createdAt", direction: "asc" as const },
      ],
    };
    const encoded = Schema.encodeSync(codec)(query);
    expect(encoded).toEqual({
      page: "2",
      pageSize: "25",
      sort: "-name,createdAt",
    });
    expect(Schema.decodeSync(codec)(encoded)).toEqual(query);
  });

  it("round-trips cleared and omitted sorting over HTTP", () => {
    const codec = Schema.toCodecStringTree(Query);
    for (const query of [
      { page: 0, pageSize: 20 },
      { page: 0, pageSize: 20, sort: [] },
    ]) {
      expect(Schema.decodeSync(codec)(Schema.encodeSync(codec)(query))).toEqual(
        query,
      );
    }
  });

  it("preserves sorting arrays in JSON", () => {
    const query = {
      page: 0,
      pageSize: 100,
      sort: [{ id: "name", direction: "asc" as const }],
    };
    expect(Schema.encodeSync(Schema.toCodecJson(Query))(query)).toEqual({
      sort: query.sort,
    });
  });

  it("omits default pagination when encoding queries", () => {
    for (const codec of [
      Query,
      Schema.toCodecJson(Query),
      Schema.toCodecStringTree(Query),
    ]) {
      const query = { page: 0, pageSize: 100 };
      expect(Schema.encodeSync(codec)(query)).toEqual({});
      expect(Schema.decodeSync(codec)({})).toEqual(query);
    }
  });

  it("omits each pagination default independently over HTTP", () => {
    const codec = Schema.toCodecStringTree(Query);
    for (const [query, encoded] of [
      [{ page: 2, pageSize: 100 }, { page: "2" }],
      [{ page: 0, pageSize: 20 }, { pageSize: "20" }],
      [{ page: 0, pageSize: 10 }, { pageSize: "10" }],
      [{ page: 0, pageSize: 25 }, { pageSize: "25" }],
    ] as const) {
      expect(Schema.encodeSync(codec)(query)).toEqual(encoded);
      expect(Schema.decodeSync(codec)(encoded)).toEqual(query);
    }
  });

  it("defaults omitted and undefined pagination for data consumers", () => {
    expect(Schema.decodeSync(Query)({})).toEqual({
      page: 0,
      pageSize: 100,
    });
    expect(
      Schema.decodeSync(Query)({ page: undefined, pageSize: undefined }),
    ).toEqual({ page: 0, pageSize: 100 });
  });

  it("supplies pagination defaults in standard search validation", async () => {
    for (const input of [
      {},
      { page: 0, pageSize: 100 },
      { page: undefined, pageSize: undefined },
    ]) {
      expect(await QueryStandard["~standard"].validate(input)).toStrictEqual({
        value: { page: 0, pageSize: 100 },
      });
    }
    expect(
      await QueryStandard["~standard"].validate({ page: 2, pageSize: 20 }),
    ).toEqual({ value: { page: 2, pageSize: 20 } });
    expect(
      await QueryStandard["~standard"].validate({ page: 0, pageSize: 50 }),
    ).toEqual({ value: { page: 0, pageSize: 50 } });
    for (const input of [{ page: -1 }, { pageSize: 0 }, { pageSize: 101 }]) {
      expect(await QueryStandard["~standard"].validate(input)).toHaveProperty(
        "issues",
      );
    }
  });

  it("keeps child pagination defaults out of URLs with root search middleware", async () => {
    const root = createRootRoute({
      search: {
        middlewares: [
          stripSearchParams<{ page?: number; pageSize?: number }>({
            page: 0,
            pageSize: DEFAULT_PAGE_SIZE,
          }),
        ],
      },
    });
    const items = createRoute({
      getParentRoute: () => root,
      path: "items",
      validateSearch: Schema.toStandardSchemaV1(
        Schema.Struct({
          ...QueryStandard.fields,
          status: Schema.optional(Schema.Literal("invited")),
        }).annotate({ identifier: "TestQuerySearch" }),
      ),
    });
    const router = createRouter({
      routeTree: root.addChildren([items]),
      history: createMemoryHistory({ initialEntries: ["/items"] }),
      isServer: false,
      origin: "http://localhost",
    });
    await router.load();
    await router.navigate({ href: "/items?page=2&pageSize=50&status=invited" });
    expect(router.state.location.search).toEqual({
      page: 2,
      pageSize: 50,
      status: "invited",
    });
    await router.navigate({
      href: "/items?page=0&pageSize=100&status=invited",
    });
    expect(router.state.location.searchStr).toBe("?status=invited");
    expect(router.state.matches.at(-1)?.search).toEqual({
      page: 0,
      pageSize: 100,
      status: "invited",
    });

    await router.navigate({ href: "/items?page=2&pageSize=100" });
    expect(router.state.location.search).toEqual({ page: 2 });
    expect(router.state.matches.at(-1)?.search).toEqual({
      page: 2,
      pageSize: 100,
    });

    await router.navigate({ href: "/items?pageSize=20" });
    expect(router.state.location.searchStr).toBe("?pageSize=20");
    expect(router.state.matches.at(-1)?.search).toEqual({
      page: 0,
      pageSize: 20,
    });

    await router.navigate({ href: "/items" });
    expect(router.state.location.searchStr).toBe("");
    expect(router.state.matches.at(-1)?.search).toEqual({
      page: 0,
      pageSize: 100,
    });
  });

  it("validates structured sorting", () => {
    expect(
      Schema.decodeSync(Query)({
        page: 2,
        pageSize: 25,
        globalFilter: "active",
        sort: [
          { id: "name", direction: "desc" },
          { id: "createdAt", direction: "asc" },
        ],
      }),
    ).toEqual({
      page: 2,
      pageSize: 25,
      globalFilter: "active",
      sort: [
        { id: "name", direction: "desc" },
        { id: "createdAt", direction: "asc" },
      ],
    });
  });

  it("keeps structured sorting when encoded", () => {
    expect(
      Schema.encodeSync(Query)({
        page: 2,
        pageSize: 25,
        sort: [
          { id: "name", direction: "desc" },
          { id: "createdAt", direction: "asc" },
        ],
      }),
    ).toEqual({
      page: 2,
      pageSize: 25,
      sort: [
        { id: "name", direction: "desc" },
        { id: "createdAt", direction: "asc" },
      ],
    });
  });

  it("reports invalid encoded sorting", () => {
    expect(() => Schema.decodeSync(SortParamFromString)("-")).toThrow(
      'Expected sort in the format "field" or "-field"',
    );
    expect(() => Schema.decodeSync(SortParamsFromString)("name,-")).toThrow(
      'Expected sort in the format "field,-otherField"',
    );
  });
});
