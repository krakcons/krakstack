import { HtmlHydrate } from "@effect/ui/html";
import { Effect, Layer, Schema } from "effect";
import { DataTable } from "../components/data-table/index.html.ts";
import { getDataTableCellText } from "../components/data-table/index.ts";

const container = document.getElementById("data-table");
const stateText = document.getElementById("state")?.textContent;
const selection = document.getElementById("selected-evaluation");

if (container && stateText && selection) {
  const decodeState = Schema.decodeUnknownEffect(
    Schema.fromJsonString(Schema.Record(Schema.String, Schema.Unknown)),
  );
  Effect.runFork(
    Effect.gen(function* () {
      const state = yield* decodeState(stateText);
      const props = yield* HtmlHydrate.decodeProps(DataTable, state);
      yield* Layer.launch(
        HtmlHydrate.hydrate(DataTable, props, container, state, {
          head: false,
          onEmit: (event) => {
            const name = (rowId: string) => {
              const row = props.rows.find(({ id }) => id === rowId);
              return row ? getDataTableCellText(row, "name") : rowId;
            };
            switch (event._tag) {
              case "ChangedQuery": {
                const url = new URL(window.location.href);
                url.searchParams.set("table", JSON.stringify(event.query));
                history.replaceState(history.state, "", url);
                break;
              }
              case "RequestedExport": {
                const url = URL.createObjectURL(
                  new Blob([event.content], {
                    type:
                      event.format === "csv"
                        ? "text/csv;charset=utf-8"
                        : "application/json",
                  }),
                );
                const link = document.createElement("a");
                link.href = url;
                link.download = `${event.name}.${event.format}`;
                link.click();
                window.setTimeout(() => URL.revokeObjectURL(url), 0);
                break;
              }
              case "RequestedRowAction":
                selection.textContent = `${props.actions?.find(({ id }) => id === event.actionId)?.label}: ${name(event.rowId)}`;
                break;
              case "RequestedBulkAction":
                selection.textContent = `${props.features?.bulkActions?.find(({ id }) => id === event.actionId)?.label}: ${event.rowIds.map(name).join(", ")}`;
                break;
              case "RequestedOwnerAction":
                selection.textContent = `${props.features?.ownerActions?.find(({ id }) => id === event.actionId)?.label}: ${event.owner} (${event.rowId})`;
                break;
              case "RequestedGroupAction":
                selection.textContent = `${props.features?.groupActions?.find(({ id }) => id === event.actionId)?.label}: ${event.group}`;
                break;
              case "ActivatedRow":
                selection.textContent = name(event.rowId);
                break;
              case "MovedToGroup": {
                const group = props.features?.groups?.find(
                  ({ id }) => id === event.columnId,
                );
                const value =
                  group?.values.find(({ id }) => id === event.value)?.label ??
                  event.value;
                selection.textContent = `${name(event.rowId)} → ${value}`;
                break;
              }
              case "ReorderedRows":
                break;
            }
          },
        }),
      );
    }),
  );
}
