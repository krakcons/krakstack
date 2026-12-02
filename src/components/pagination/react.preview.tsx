import { useState } from "react";
import { getLocale } from "@/paraglide/runtime";
import {
  initialPagination,
  paginationPreviewExamples,
  paginationPreviewProps,
} from "./index.preview";
import { Pagination } from "./react";

export function Preview() {
  const [state, setState] = useState(initialPagination);
  return (
    <div className="grid gap-8">
      {paginationPreviewExamples().map(({ key, label, className, props }) => (
        <section key={key} className="grid gap-3">
          <p className="text-muted-foreground text-sm font-medium">{label}</p>
          <Pagination
            {...paginationPreviewProps(state)}
            {...props}
            className={className}
            locale={getLocale()}
            onPageChange={(page) => setState((prev) => ({ ...prev, page }))}
            onPageSizeChange={(pageSize) => setState({ page: 0, pageSize })}
          />
        </section>
      ))}
    </div>
  );
}
