import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Check, Minus } from "@/lib/lucide-effect";
import { accessTableClasses as styles } from "../classes";
import { accessTable } from "../index";
import { AccessTablePropsSchema } from "../schema";

export type { AccessTableProps } from "../schema";

export const AccessTable = Html.component({
  name: "AccessTable",
  props: AccessTablePropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const { text, tables } = accessTable(h.props);
    return h.div.class(styles.root).children(
      tables.map(({ title, columns, rows }) =>
        h.div.class(styles.scroll).children(
          h.table.class(styles.table).children(
            h.caption.class(styles.caption).children(title),
            h.thead.class(styles.header).children(
              h.tr.children(
                h.th
                  .class(styles.cell)
                  .attr("scope", "col")
                  .children(text.resource),
                h.th
                  .class(styles.cell)
                  .attr("scope", "col")
                  .children(text.action),
                columns.map(({ label }) =>
                  h.th.class(styles.grant).attr("scope", "col").children(label),
                ),
              ),
            ),
            h.tbody.children(
              rows.map(
                ({ resource, action, resourceLabel, actionLabel, cells }) =>
                  h.tr.class(styles.row).children(
                    h.td
                      .class(styles.cell)
                      .children(
                        resourceLabel,
                        h.code.class(styles.code).children(resource),
                      ),
                    h.th
                      .class(styles.cell)
                      .attr("scope", "row")
                      .children(
                        actionLabel,
                        h.code.class(styles.code).children(action),
                      ),
                    cells.map(({ allowed }) =>
                      h.td
                        .class(styles.grant)
                        .children(
                          h.span
                            .class("sr-only")
                            .children(allowed ? text.allowed : text.denied),
                          (allowed ? Check : Minus)(h, {
                            size: 16,
                            className: allowed ? styles.allowed : styles.denied,
                          }),
                        ),
                    ),
                  ),
              ),
            ),
          ),
        ),
      ),
    );
  },
});
