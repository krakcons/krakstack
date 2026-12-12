import { Effect, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Command, Component, UiSchema } from "effect/ui";
import { AuditLogQuery } from "../../../api.group";
import { AuditLog } from "../../index";
import { AuditLogProps } from "./schema";

const State = Schema.toType(AuditLogQuery);
const events = UiSchema.TaggedEnum({ StateChanged: { state: State } });
export const AuditLogMessage = UiSchema.TaggedEnum({
  StateChanged: { state: State },
  Retry: {},
});

const Retry = Command.make("AuditLog/Retry", { args: AuditLog.args }, (args) =>
  AuditLog.invalidate(args).pipe(Effect.as(Component.noop)),
);

export const auditLogOptions = {
  name: "AuditLogView",
  props: AuditLogProps,
  model: State,
  message: AuditLogMessage,
  events,
  queries: {
    page: {
      query: AuditLog,
      args: ({
        props,
        model,
      }: {
        props: AuditLogProps;
        model: typeof State.Type;
      }) => ({ scopeKey: props.scopeKey, query: model }),
      dropPrevious: true,
      restore: false,
    },
  },
  restore: false,
} as const;

type State = typeof State.Type;
type Message = typeof AuditLogMessage.Type;
type Events = typeof events.Type;
type Queries = { readonly page: Component.QueryOne<typeof AuditLog> };
export const auditLogBehaviours: {
  init: (input: { props: AuditLogProps }) => State;
  update: (
    context: Component.Update<State, Message, Events, AuditLogProps, Queries>,
    message: Message,
  ) => Component.Step<State, Message, Events, never, Queries> | State;
} = {
  init: ({ props }) => props.initialState ?? { page: 0, pageSize: 20 },
  update: Component.define(auditLogOptions).update({
    StateChanged: ($, event) =>
      Schema.is(State)(event.state) ? $.set(event.state).emit(event) : $.model,
    Retry: ($) =>
      $.run(Retry.make({ scopeKey: $.props.scopeKey, query: $.model })),
  }),
};

export const auditLogTableProps = (
  props: AuditLogProps,
  state: typeof State.Type,
  result: AsyncResult.AsyncResult<
    typeof AuditLog.success.Type,
    typeof AuditLog.error.Type
  >,
  error: string,
) => {
  const page = AsyncResult.getOrElse(result, () => null);
  const { locale, events, messages } = props;
  return {
    ...(locale === undefined ? {} : { locale }),
    ...(events === undefined ? {} : { events }),
    ...(messages === undefined ? {} : { messages }),
    entries: page?.data ?? [],
    rowCount: page?.meta.total ?? (state.page + 1) * state.pageSize,
    state,
    loading: AsyncResult.isInitial(result) || AsyncResult.isWaiting(result),
    ...(AsyncResult.isFailure(result) ? { error } : {}),
  };
};

export const auditLogFeedback = (
  locale: string | undefined,
  messages: AuditLogProps["messages"],
) => {
  const language = locale?.toLowerCase().split("-")[0] ?? "en";
  const local = messages?.[language];
  const exact = locale ? messages?.[locale] : undefined;
  return {
    error:
      exact?.error ??
      local?.error ??
      (language === "fr"
        ? "Impossible de charger le journal d’audit."
        : "Couldn't load the audit log."),
    retry:
      exact?.retry ??
      local?.retry ??
      (language === "fr" ? "Réessayer" : "Try again"),
  };
};
