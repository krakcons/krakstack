import { DEFAULT_PAGE_SIZE, ListQuery } from "@/lib/query";
import { Schema } from "effect";

const httpQuery = Schema.toCodecStringTree(ListQuery);

export const encoded = Schema.encodeSync(httpQuery)({
  page: 0,
  pageSize: DEFAULT_PAGE_SIZE,
  sort: [{ id: "name", direction: "asc" }],
});
// { sort: "name" }

export const decoded = Schema.decodeUnknownSync(httpQuery)(encoded);
