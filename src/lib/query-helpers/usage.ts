import { DEFAULT_PAGE_SIZE, Query } from "@/lib/query";
import { Schema } from "effect";

const httpQuery = Schema.toCodecStringTree(Query);

export const encoded = Schema.encodeSync(httpQuery)({
  page: 0,
  pageSize: DEFAULT_PAGE_SIZE,
  sort: [{ id: "name", direction: "asc" }],
});
// { sort: "name" }

export const decoded = Schema.decodeUnknownSync(httpQuery)(encoded);
