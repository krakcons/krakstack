import {
  HttpApi,
  HttpApiEndpoint,
  HttpApiError,
  HttpApiGroup,
  HttpApiSchema,
} from "effect/http-api";
import {
  CreateTask,
  SetTaskCompleted,
  Task,
  TaskIdParams,
  Tasks,
  tasksPath,
} from "./schema.ts";

const tasks = HttpApiGroup.make("tasks").add(
  HttpApiEndpoint.get("list", tasksPath, { success: Tasks }),
  HttpApiEndpoint.post("create", tasksPath, {
    payload: CreateTask,
    success: Task,
  }),
  HttpApiEndpoint.patch("update", `${tasksPath}/:id`, {
    params: TaskIdParams,
    payload: SetTaskCompleted,
    success: Task,
    error: HttpApiError.NotFound,
  }),
  HttpApiEndpoint.delete("remove", `${tasksPath}/:id`, {
    params: TaskIdParams,
    success: HttpApiSchema.NoContent,
    error: HttpApiError.NotFound,
  }),
);

export const TaskApi = HttpApi.make("TaskApi").add(tasks);
