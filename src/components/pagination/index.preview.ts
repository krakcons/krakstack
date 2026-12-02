import { m } from "@/paraglide/messages";

export const initialPagination = { page: 2, pageSize: 20 };

export const paginationPreviewExamples = () =>
  [
    {
      key: "full",
      label: m.pagination_preview_full(),
      className: "px-0",
      props: { selectedRows: 3 },
    },
    {
      key: "compact",
      label: m.pagination_preview_compact(),
      className: "max-w-sm",
      props: { compact: true, showResults: false },
    },
  ] as const;

export const paginationPreviewProps = ({
  page,
  pageSize,
}: typeof initialPagination) => ({
  page,
  pageSize,
  totalRows: 137,
  pageCount: Math.ceil(137 / pageSize),
});
