import { Schema } from "effect";

export const taskTitleMaxLength = 80;

export const TaskTitle = Schema.Trim.check(
  Schema.isNonEmpty(),
  Schema.isMaxLength(taskTitleMaxLength),
).annotate({ identifier: "TaskTitle" });

export const Task = Schema.Struct({
  id: Schema.String,
  title: TaskTitle,
  completed: Schema.Boolean,
}).annotate({
  identifier: "Task",
});
export type Task = typeof Task.Type;
export const Tasks = Schema.Array(Task).annotate({ identifier: "Tasks" });

export const CreateTask = Schema.Struct({ title: TaskTitle }).annotate({
  identifier: "CreateTask",
});
export const SetTaskCompleted = Schema.Struct({
  completed: Schema.Boolean,
}).annotate({ identifier: "SetTaskCompleted" });

export const tasksPath = "/api/tasks";
export const TaskIdParams = Schema.Struct({ id: Schema.String }).annotate({
  identifier: "TaskIdParams",
});
