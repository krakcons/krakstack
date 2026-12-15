import { Check, Minus } from "lucide-react";
import { accessTableClasses as styles } from "../classes";
import { accessTable } from "../index";
import type { AccessTableProps } from "../schema";

export type { AccessTableMessages, AccessTableProps } from "../schema";

export const AccessTable = (props: AccessTableProps) => {
  const { text, tables } = accessTable(props);
  return (
    <div className={styles.root}>
      {tables.map(({ title, columns, rows }) => (
        <div key={title} className={styles.scroll}>
          <table className={styles.table}>
            <caption className={styles.caption}>{title}</caption>
            <thead className={styles.header}>
              <tr>
                <th className={styles.cell} scope="col">
                  {text.resource}
                </th>
                <th className={styles.cell} scope="col">
                  {text.action}
                </th>
                {columns.map(({ id, label }) => (
                  <th className={styles.grant} scope="col" key={id}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(
                ({
                  permission,
                  resource,
                  action,
                  resourceLabel,
                  actionLabel,
                  cells,
                }) => (
                  <tr className={styles.row} key={permission}>
                    <td className={styles.cell}>
                      {resourceLabel}
                      <code className={styles.code}>{resource}</code>
                    </td>
                    <th className={styles.cell} scope="row">
                      {actionLabel}
                      <code className={styles.code}>{action}</code>
                    </th>
                    {cells.map(({ id, allowed }) => (
                      <td className={styles.grant} key={id}>
                        <span className="sr-only">
                          {allowed ? text.allowed : text.denied}
                        </span>
                        {allowed ? (
                          <Check aria-hidden className={styles.allowed} />
                        ) : (
                          <Minus aria-hidden className={styles.denied} />
                        )}
                      </td>
                    ))}
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
};
