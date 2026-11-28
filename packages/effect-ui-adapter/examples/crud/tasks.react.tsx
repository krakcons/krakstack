import { Button } from "@base-ui/react/button";
import { effectUiToReact } from "@krak-stack/effect-ui-adapter";
import { taskCopy } from "./copy.ts";
import { taskTitleMaxLength } from "./schema.ts";
import {
  initTasks,
  isTaskListBusy,
  TaskList,
  TaskMessage,
  taskStatus,
} from "./tasks.ts";

export const makeReactTaskList = (
  options?: Parameters<typeof effectUiToReact>[3],
) =>
  effectUiToReact(
    TaskList,
    initTasks,
    ({ model, props, send }) => {
      const copy = taskCopy(props.locale);
      const busy = isTaskListBusy(model);
      return (
        <div className="task-list">
          <form
            className="task-form"
            onSubmit={(event) => {
              event.preventDefault();
              send(TaskMessage.SubmittedTask());
            }}
          >
            <label>
              <span className="label">{copy.label}</span>
              <input
                className="input"
                name="title"
                required
                maxLength={taskTitleMaxLength}
                value={model.draft}
                disabled={model.read === "loading" || model.write === "pending"}
                onChange={(event) =>
                  send(
                    TaskMessage.UpdatedTitle({
                      title: event.currentTarget.value,
                    }),
                  )
                }
              />
            </label>
            <Button className="btn" type="submit" disabled={busy}>
              {copy.add}
            </Button>
          </form>
          <p className="task-status" role="status">
            {taskStatus(model, copy)}
          </p>
          <ul className="task-items">
            {model.tasks.map((task) => (
              <li className="task-row" key={task.id}>
                {task.completed ? (
                  <s>{task.title}</s>
                ) : (
                  <span>{task.title}</span>
                )}
                <div className="button-group task-actions">
                  <Button
                    className="btn"
                    type="button"
                    data-variant="outline"
                    data-size="sm"
                    disabled={busy}
                    onClick={() =>
                      send(TaskMessage.ClickedToggleTask({ id: task.id }))
                    }
                  >
                    {task.completed ? copy.reopen : copy.complete}
                  </Button>
                  <Button
                    className="btn"
                    type="button"
                    data-variant="destructive"
                    data-size="sm"
                    disabled={busy}
                    onClick={() =>
                      send(TaskMessage.ClickedDeleteTask({ id: task.id }))
                    }
                  >
                    {copy.remove}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      );
    },
    options,
  );

export const ReactTaskList = makeReactTaskList();
