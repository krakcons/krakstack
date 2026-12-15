import { Pagination } from "@krak-stack/registry/pagination/react";
import { useState } from "react";

export const ResultPages = ({ totalRows }: { totalRows: number }) => {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  return (
    <Pagination
      page={page}
      pageSize={pageSize}
      pageCount={Math.ceil(totalRows / pageSize)}
      totalRows={totalRows}
      onPageChange={setPage}
      onPageSizeChange={(size) => {
        setPage(0);
        setPageSize(size);
      }}
    />
  );
};
