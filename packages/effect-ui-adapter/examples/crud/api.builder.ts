import { Context, Effect, Layer } from "effect";
import { HttpRouter, HttpServer, HttpServerResponse } from "effect/http";
import { HttpApiBuilder, HttpApiError } from "effect/http-api";
import { TaskApi } from "./api.ts";
import { Tasks, type Task } from "./schema.ts";

class TaskStore extends Context.Service<TaskStore>()("crud/TaskStore", {
  make: Effect.sync(() => {
    const tasks = new Map<string, Task>();
    return {
      list: Effect.sync(() => [...tasks.values()]),
      create: Effect.fn("TaskStore.create")(function* ({
        title,
      }: {
        title: string;
      }) {
        const task = { id: crypto.randomUUID(), title, completed: false };
        tasks.set(task.id, task);
        return task;
      }),
      update: Effect.fn("TaskStore.update")(function* ({
        id,
        completed,
      }: {
        id: string;
        completed: boolean;
      }) {
        const task = tasks.get(id);
        if (!task) return yield* new HttpApiError.NotFound({});
        const updated = { ...task, completed };
        tasks.set(id, updated);
        return updated;
      }),
      remove: Effect.fn("TaskStore.remove")(function* ({ id }: { id: string }) {
        if (!tasks.delete(id)) return yield* new HttpApiError.NotFound({});
      }),
    };
  }),
}) {
  static readonly layer = Layer.effect(this, this.make);
}

const encodeTasks = HttpServerResponse.schemaJson(Tasks);

const handlers = HttpApiBuilder.group(TaskApi, "tasks", (group) =>
  Effect.gen(function* () {
    const store = yield* TaskStore;
    return group
      .handle("list", () =>
        store.list.pipe(
          Effect.flatMap((tasks) =>
            encodeTasks(tasks, {
              headers: { "Cache-Control": "no-store" },
            }),
          ),
          Effect.orDie,
        ),
      )
      .handle("create", ({ payload }) => store.create(payload))
      .handle("update", ({ params, payload }) =>
        store.update({ ...params, ...payload }),
      )
      .handle("remove", ({ params }) => store.remove(params));
  }),
);

export const makeTaskApi = () =>
  HttpRouter.toWebHandler(
    HttpApiBuilder.layer(TaskApi).pipe(
      Layer.provide(handlers),
      Layer.provide(TaskStore.layer),
      Layer.provide(HttpServer.layerServices),
    ),
  );
