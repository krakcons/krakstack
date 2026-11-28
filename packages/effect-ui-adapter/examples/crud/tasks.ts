import { Command, Component, Query, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Button } from "@effect/ui-kit";
import { Effect, Layer, Option, Schema } from "effect";
import { FetchHttpClient } from "effect/http";
import { HttpApiClient } from "effect/http-api";
import { AsyncResult } from "effect/reactivity";
import { TaskApi } from "./api.ts";
import { taskCopy } from "./copy.ts";
import { Tasks, TaskTitle, taskTitleMaxLength } from "./schema.ts";

const tasksTag = Query.Tag("tasks");
const ReadState = Schema.Literals([
  "loading",
  "refreshing",
  "ready",
  "failed",
]).annotate({
  identifier: "TaskReadState",
});
const WriteState = Schema.Literals([
  "idle",
  "pending",
  "failed",
  "invalid",
]).annotate({ identifier: "TaskWriteState" });
const Mutation = UiSchema.TaggedEnum({
  Create: { title: TaskTitle },
  SetCompleted: { id: Schema.String, completed: Schema.Boolean },
  Delete: { id: Schema.String },
}).annotate({ identifier: "TaskMutation" });

class ReadTasksFailed extends Schema.TaggedError<ReadTasksFailed>()(
  "ReadTasksFailed",
  {},
) {}

class ReadTasks extends Query.Service<ReadTasks>()("crud/ReadTasks", {
  success: Tasks,
  error: ReadTasksFailed,
  staleTime: "Infinity",
  tags: [tasksTag],
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* HttpApiClient.make(TaskApi);
      return () =>
        api.tasks.list().pipe(Effect.mapError(() => new ReadTasksFailed()));
    }),
  );
}

export const TaskMessage = UiSchema.TaggedEnum({
  UpdatedTitle: { title: Schema.String },
  SubmittedTask: {},
  ClickedToggleTask: { id: Schema.String },
  ClickedDeleteTask: { id: Schema.String },
  SucceededWriteTask: { clearDraft: Schema.Boolean },
  FailedWriteTask: {},
  ChangedReadTasks: { state: ReadState, tasks: Schema.optional(Tasks) },
}).annotate({ identifier: "TaskMessage" });

class WriteTask extends Command.Service<WriteTask>()("crud/WriteTask", {
  args: { mutation: Mutation },
  success: TaskMessage,
  invalidates: () => [tasksTag],
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* HttpApiClient.make(TaskApi);
      return ({ mutation }) => {
        const write =
          mutation._tag === "Create"
            ? api.tasks.create({ payload: { title: mutation.title } })
            : mutation._tag === "SetCompleted"
              ? api.tasks.update({
                  params: { id: mutation.id },
                  payload: { completed: mutation.completed },
                })
              : api.tasks.remove({ params: { id: mutation.id } });
        return write.pipe(
          Effect.match({
            onSuccess: () =>
              TaskMessage.SucceededWriteTask({
                clearDraft: mutation._tag === "Create",
              }),
            onFailure: () => TaskMessage.FailedWriteTask(),
          }),
        );
      };
    }),
  );
}

const TaskProps = Schema.Struct({
  locale: Schema.Literals(["en", "fr"]),
}).annotate({ identifier: "TaskProps" });

const TaskModel = Schema.Struct({
  draft: Schema.String,
  tasks: Tasks,
  read: ReadState,
  write: WriteState,
}).annotate({ identifier: "TaskModel" });
type TaskModel = typeof TaskModel.Type;

export const initTasks = (): TaskModel => ({
  draft: "",
  tasks: [],
  read: "loading",
  write: "idle",
});

const decodeTitle = Schema.decodeUnknownOption(TaskTitle);

export const isTaskListBusy = (model: TaskModel) =>
  model.write === "pending" ||
  model.read === "loading" ||
  model.read === "refreshing";

const TaskListNoDeps = Html.component({
  name: "TaskList",
  props: TaskProps,
  model: TaskModel,
  message: TaskMessage,
  queries: {
    tasks: {
      query: ReadTasks,
      args: () => ({}),
      // Bridge query results into the model snapshot read by the React adapter.
      onChange: (result) =>
        AsyncResult.isSuccess(result)
          ? TaskMessage.ChangedReadTasks({
              state: result.waiting ? "refreshing" : "ready",
              tasks: result.value,
            })
          : TaskMessage.ChangedReadTasks({
              state: AsyncResult.isFailure(result) ? "failed" : "loading",
            }),
    },
  },
}).make({
  init: initTasks,
  update: {
    UpdatedTitle: ($, { title }) =>
      $.model.write === "pending"
        ? $.model
        : $.evolve({ draft: title, write: "idle" }),
    SubmittedTask: ($) => {
      if (isTaskListBusy($.model)) return $.model;
      const title = decodeTitle($.model.draft);
      return Option.isNone(title)
        ? $.evolve({ write: "invalid" })
        : $.evolve({ write: "pending" }).run(
            WriteTask.make({
              mutation: Mutation.Create({ title: title.value }),
            }),
          );
    },
    ClickedToggleTask: ($, { id }) => {
      const task = $.model.tasks.find((task) => task.id === id);
      return isTaskListBusy($.model) || !task
        ? $.model
        : $.evolve({ write: "pending" }).run(
            WriteTask.make({
              mutation: Mutation.SetCompleted({
                id,
                completed: !task.completed,
              }),
            }),
          );
    },
    ClickedDeleteTask: ($, { id }) =>
      isTaskListBusy($.model) || !$.model.tasks.some((task) => task.id === id)
        ? $.model
        : $.evolve({ write: "pending" }).run(
            WriteTask.make({ mutation: Mutation.Delete({ id }) }),
          ),
    SucceededWriteTask: ($, { clearDraft }) =>
      $.evolve({ write: "idle", draft: clearDraft ? "" : $.model.draft }),
    FailedWriteTask: ($) => $.evolve({ write: "failed" }),
    ChangedReadTasks: ($, { state, tasks }) =>
      $.evolve({ read: state, tasks: tasks ?? $.model.tasks }),
  },
  view: (h, model) => {
    const copy = taskCopy(h.props.locale);
    const busy = isTaskListBusy(model);
    return h.div.class("task-list").children(
      h.form
        .class("task-form")
        .on("submit", TaskMessage.SubmittedTask())
        .children(
          h.label.children(
            h.span.class("label").children(copy.label),
            h.input
              .class("input")
              .attr("name", "title")
              .attr("required", "")
              .attr("maxlength", String(taskTitleMaxLength))
              .value(model.draft)
              .disabled(model.read === "loading" || model.write === "pending")
              .on("input", ({ value }) =>
                TaskMessage.UpdatedTitle({ title: value }),
              ),
          ),
          Button(h, { props: { type: "submit", disabled: busy } })
            .class("btn")
            .children(copy.add),
        ),
      h.p
        .class("task-status")
        .attr("role", "status")
        .children(taskStatus(model, copy)),
      h.ul.class("task-items").children(
        model.tasks.map((task) =>
          h.li
            .key(task.id)
            .class("task-row")
            .children(
              task.completed ? h.s(task.title) : h.span(task.title),
              h.div.class("button-group task-actions").children(
                Button(h, {
                  props: { disabled: busy },
                  onPress: TaskMessage.ClickedToggleTask({ id: task.id }),
                })
                  .class("btn")
                  .attr("data-variant", "outline")
                  .attr("data-size", "sm")
                  .children(task.completed ? copy.reopen : copy.complete),
                Button(h, {
                  props: { disabled: busy },
                  onPress: TaskMessage.ClickedDeleteTask({ id: task.id }),
                })
                  .class("btn")
                  .attr("data-variant", "destructive")
                  .attr("data-size", "sm")
                  .children(copy.remove),
              ),
            ),
        ),
      ),
    );
  },
});

export const TaskList = TaskListNoDeps.pipe(
  Component.provide(
    Layer.merge(ReadTasks.layer, WriteTask.layer).pipe(
      Layer.provide(FetchHttpClient.layer),
    ),
  ),
);

export const taskStatus = (
  model: TaskModel,
  copy: ReturnType<typeof taskCopy>,
) => {
  if (model.write === "invalid") return copy.invalid;
  if (model.write === "failed" || model.read === "failed") return copy.failed;
  if (model.read === "loading") return copy.loading;
  return model.tasks.length === 0 ? copy.empty : "";
};
