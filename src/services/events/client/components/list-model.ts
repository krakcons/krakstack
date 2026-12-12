import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { AsyncResult } from "effect/reactivity";
import { DataTableQuerySchema } from "@/components/data-table/schema";
import { EventsList } from "../index";

export const listFields = {
  scopeKey: EventsList.args.fields.scopeKey,
  initialState: Schema.optionalKey(DataTableQuerySchema),
};
export const listMessages = {
  title: Schema.optionalKey(Schema.String),
  error: Schema.optionalKey(Schema.String),
  empty: Schema.optionalKey(Schema.String),
};
export const ListState = DataTableQuerySchema;
export type ListState = typeof ListState.Type;
export const ListMessage = UiSchema.TaggedEnum({
  StateChanged: { state: ListState },
  OpenSession: { sessionId: Schema.String },
});
export type ListMessage = typeof ListMessage.Type;

export const initList = ({
  props,
}: {
  props: { initialState?: ListState };
}): ListState => props.initialState ?? { page: 0, pageSize: 20 };

export const listResultProps = <A, E>(
  result: AsyncResult.AsyncResult<
    {
      readonly data: readonly A[];
      readonly meta: { readonly total: number };
      readonly dataById?: NonNullable<typeof EventsList.success.Type.dataById>;
    },
    E
  >,
  state: ListState,
  messages: { error: string; empty: string },
) => {
  const page = AsyncResult.getOrElse(result, () => null);
  return {
    rows: page?.data ?? [],
    ...(page?.dataById === undefined ? {} : { dataById: page.dataById }),
    rowCount: page?.meta.total ?? (state.page + 1) * state.pageSize,
    status: {
      loading: AsyncResult.isInitial(result) || AsyncResult.isWaiting(result),
      empty: messages.empty,
      ...(AsyncResult.isFailure(result) ? { error: messages.error } : {}),
    },
  };
};
