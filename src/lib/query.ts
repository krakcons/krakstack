import { Schema } from "effect";
import { FilterSchema } from "@/components/filter-button/schema";
import {
  DEFAULT_PAGE_SIZE,
  PaginationSchema,
} from "@/components/pagination/schema";
import { ViewSchema } from "@/components/view-button/schema";

export {
  ColumnFilter,
  ColumnFilters,
  FilterSchema,
  TextFilterOperator,
} from "@/components/filter-button/schema";
export {
  DEFAULT_PAGE_SIZE,
  PaginatedResponse,
  PaginationMeta,
  PaginationSchema,
  type PaginationMetaType,
} from "@/components/pagination/schema";
export {
  SortDirection,
  SortParam,
  SortParamFromString,
  SortParams,
  SortParamsFromString,
  type SortState,
} from "@/components/view-button/schema";

export const ListQuery = Schema.Struct({
  ...PaginationSchema.fields,
  ...FilterSchema.fields,
  sort: ViewSchema.fields.sort,
}).annotate({
  identifier: "ListQuery",
  title: "List Query",
  description:
    "Zero-based page request parameters with optional filtering and sorting for list endpoints.",
  examples: [
    {
      page: 0,
      pageSize: DEFAULT_PAGE_SIZE,
      globalFilter: "housing",
      sort: [
        { id: "publicName", direction: "desc" },
        { id: "createdAt", direction: "asc" },
      ],
    },
  ],
});

export type ListQueryType = typeof ListQuery.Type;
export type ListQueryEncoded = typeof ListQuery.Encoded;

export const ListQueryStandard = Schema.toStandardSchemaV1(ListQuery);

/** @deprecated Use ListQuery to distinguish this schema from Effect UI Query. */
export const Query = ListQuery;
/** @deprecated Use ListQueryType. */
export type QueryType = ListQueryType;
/** @deprecated Use ListQueryEncoded. */
export type QueryEncoded = ListQueryEncoded;
/** @deprecated Use ListQueryStandard. */
export const QueryStandard = ListQueryStandard;
