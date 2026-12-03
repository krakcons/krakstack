import { Html } from "effect/ui/html";
import { Select } from "effect/ui/kit";
import { Button } from "@/components/effectcn/button";
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectList,
  SelectPopup,
  SelectPositioner,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectTrigger,
  SelectValue,
} from "@/components/effectcn/select";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  defaultPageSizes,
  PaginationMessage as Message,
  paginationBehaviours,
  paginationMessages,
  paginationNavigation,
  paginationPageLabel,
  paginationOptions,
} from "./index";

export type { PaginationSharedProps as PaginationProps } from "./schema";

const icons = {
  goToFirstPage: ChevronsLeft,
  goToPreviousPage: ChevronLeft,
  goToNextPage: ChevronRight,
  goToLastPage: ChevronsRight,
} as const;

export const Pagination = Html.component({
  ...paginationOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...paginationBehaviours,
  view: (h, open) => {
    const {
      compact,
      page,
      pageCount,
      pageSize,
      pageSizes = defaultPageSizes,
      selectedRows = 0,
      showResults = true,
      totalRows,
    } = h.props;
    const labels = paginationMessages(
      h.props.locale ?? h.reads.localeConfig?.locale,
      h.props.messages,
    );
    const navigation = paginationNavigation(page, pageCount);
    const pageLabel = paginationPageLabel(page, pageCount, labels.pageOf);
    const items = pageSizes.map((size) => ({
      value: String(size),
      label: String(size),
    }));
    return h.div
      .attr("data-slot", "pagination")
      .class(
        cn(
          "flex flex-col gap-3 px-2 sm:flex-row sm:items-center sm:justify-between",
          compact && "gap-2 px-0 sm:flex-col sm:items-stretch",
          h.props.className,
        ),
      )
      .children(
        showResults &&
          h.div
            .class(
              "text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-sm",
            )
            .children(
              h.span.children(labels.results(totalRows)),
              selectedRows > 0 &&
                h.span.children(labels.selectedOf(selectedRows, totalRows)),
            ),
        h.div
          .class(
            cn(
              "flex items-center gap-4 sm:justify-end",
              compact && "flex-wrap justify-between gap-2 sm:justify-between",
            ),
          )
          .children(
            Select(h, {
              props: {
                open,
                items,
                value: items.some(({ value }) => value === String(pageSize))
                  ? String(pageSize)
                  : null,
                placeholder: String(pageSize),
                side: "top",
                alignItemWithTrigger: false,
              },
              onEmit: {
                RequestedOpen: () => Message.Opened(),
                RequestedClose: () => Message.Closed(),
                Picked: ({ value }) => {
                  const selected = pageSizes.find(
                    (size) => String(size) === value,
                  );
                  return selected === undefined
                    ? undefined
                    : Message.SizeRequested({ pageSize: selected });
                },
                Settled: () => undefined,
              },
              view: (select) =>
                h.div.class("flex items-center gap-2").children(
                  SelectLabel(h, select, {
                    class: cn("mb-0", !compact && "sr-only sm:not-sr-only"),
                  }).children(labels.pageSize),
                  SelectTrigger(h, select, {
                    size: "sm",
                    class: "min-w-0",
                  }).children(SelectValue(h, select), SelectIcon(h, select)),
                  SelectPositioner(h, select).children(
                    SelectPopup(h, select, {
                      size: "sm",
                      class: h.props.pageSizeContentClassName,
                    }).children(
                      SelectScrollUpArrow(h, select),
                      SelectList(h, select).children(
                        ...items.map(({ value, label }) =>
                          SelectItem(h, select, { value }).children(
                            SelectItemText(h, select).children(label),
                            SelectItemIndicator(h, select, { value }),
                          ),
                        ),
                      ),
                      SelectScrollDownArrow(h, select),
                    ),
                  ),
                ),
            }),
            h.div.class("flex items-center gap-2").children(
              pageLabel !== undefined &&
                h.div.class("text-sm font-medium").children(pageLabel),
              h.div.class("flex items-center gap-1").children(
                ...(
                  [
                    "goToFirstPage",
                    "goToPreviousPage",
                    "goToNextPage",
                    "goToLastPage",
                  ] as const
                ).map((key) => {
                  const Icon = icons[key];
                  const control = navigation[key];
                  return Button(h, {
                    size: "icon-sm",
                    class: control.edge
                      ? compact
                        ? "hidden"
                        : "hidden lg:inline-flex"
                      : undefined,
                    props: { type: "button", disabled: control.disabled },
                    onPress: Message.PageRequested({ page: control.page }),
                  })
                    .key(key)
                    .attr("aria-label", labels[key])
                    .children(Icon(h));
                }),
              ),
            ),
          ),
      );
  },
});
