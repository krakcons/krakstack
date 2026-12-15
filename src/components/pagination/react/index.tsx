import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { useId } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { resolvePaginationClasses } from "../classes";
import {
  defaultPageSizes,
  paginationMessages,
  paginationNavigation,
  paginationPageLabel,
  type PaginationMessageTranslations,
} from "../index";
import type { PaginationSharedProps } from "../schema";

export {
  paginationMessages,
  type PaginationMessages,
  type PaginationMessageTranslations,
} from "../index";

export type PaginationProps = Omit<PaginationSharedProps, "messages"> & {
  messages?: PaginationMessageTranslations | undefined;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

export function Pagination({
  classes: classOverrides,
  className,
  pageSizeContentClassName,
  compact = false,
  locale: localeOverride,
  messages: messageOverrides,
  onPageChange,
  onPageSizeChange,
  page,
  pageCount,
  pageSize,
  pageSizes = defaultPageSizes,
  selectedRows = 0,
  showResults = true,
  totalRows,
}: PaginationProps) {
  const paginationClasses = resolvePaginationClasses(classOverrides);
  const locale = useKrakstackLocale(localeOverride);
  const labels = paginationMessages(locale, messageOverrides);
  const pageSizeId = useId();
  const navigation = paginationNavigation(page, pageCount);
  const pageLabel = paginationPageLabel(page, pageCount, labels.pageOf);

  return (
    <div
      data-slot="pagination"
      className={cn(
        paginationClasses.root,
        compact && paginationClasses.compactRoot,
        className,
      )}
    >
      {showResults ? (
        <div className={paginationClasses.summary}>
          <span>{labels.results(totalRows)}</span>
          {selectedRows > 0 ? (
            <span>{labels.selectedOf(selectedRows, totalRows)}</span>
          ) : null}
        </div>
      ) : null}
      <div
        className={cn(
          paginationClasses.controls,
          compact && paginationClasses.compactControls,
        )}
      >
        <div className={paginationClasses.controlGroup}>
          <Label
            htmlFor={pageSizeId}
            className={cn("hidden text-sm sm:block", compact && "block")}
          >
            {labels.pageSize}
          </Label>
          <Select
            items={pageSizes.map((size) => ({
              label: size.toString(),
              value: size.toString(),
            }))}
            value={`${pageSize}`}
            onValueChange={(value) => onPageSizeChange(Number(value))}
          >
            <SelectTrigger className="h-8 w-[70px]" id={pageSizeId}>
              <SelectValue placeholder={pageSize} />
            </SelectTrigger>
            <SelectContent side="top" className={pageSizeContentClassName}>
              {pageSizes.map((size) => (
                <SelectItem key={size} value={`${size}`}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className={paginationClasses.controlGroup}>
          {pageLabel !== undefined && (
            <div className="flex items-center justify-center text-sm font-medium sm:block">
              {pageLabel}
            </div>
          )}
          <div className={paginationClasses.navigation}>
            <Button
              className={cn("hidden h-8 w-8 p-0 lg:flex", compact && "!hidden")}
              disabled={navigation.goToFirstPage.disabled}
              onClick={() => onPageChange(navigation.goToFirstPage.page)}
              type="button"
            >
              <span className="sr-only">{labels.goToFirstPage}</span>
              <ChevronsLeft />
            </Button>
            <Button
              className="h-8 w-8 p-0"
              disabled={navigation.goToPreviousPage.disabled}
              onClick={() => onPageChange(navigation.goToPreviousPage.page)}
              type="button"
            >
              <span className="sr-only">{labels.goToPreviousPage}</span>
              <ChevronLeft />
            </Button>
            <Button
              className="h-8 w-8 p-0"
              disabled={navigation.goToNextPage.disabled}
              onClick={() => onPageChange(navigation.goToNextPage.page)}
              type="button"
            >
              <span className="sr-only">{labels.goToNextPage}</span>
              <ChevronRight />
            </Button>
            <Button
              className={cn("hidden h-8 w-8 p-0 lg:flex", compact && "!hidden")}
              disabled={navigation.goToLastPage.disabled}
              onClick={() => onPageChange(navigation.goToLastPage.page)}
              type="button"
            >
              <span className="sr-only">{labels.goToLastPage}</span>
              <ChevronsRight />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
