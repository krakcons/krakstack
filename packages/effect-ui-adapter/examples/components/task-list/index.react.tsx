import { Button } from "@base-ui/react/button";
import { type MessageLog, View } from "@effect/ui";
import { useModel } from "@krak-stack/effect-ui-adapter/react";
import { taskCopy } from "../../crud/copy.ts";
import { taskTitleMaxLength } from "../../crud/schema.ts";
import {
  isTaskListBusy,
  provideTaskList,
  taskListBehavior,
  TaskListDefinition,
  TaskMessage,
  taskStatus,
} from "./index.ts";

// The adapter runs the model; JSX supplies the only visible view.
const TaskList = TaskListDefinition.make({
  ...taskListBehavior,
  view: () => View.text(""),
}).pipe(provideTaskList);

export const ReactTaskList = ({
  locale,
  messageLog,
}: {
  readonly locale: Parameters<typeof taskCopy>[0];
  readonly messageLog?: MessageLog.MessageLog | undefined;
}) => {
  const { model, send } = useModel(TaskList, { locale }, { messageLog });
  const copy = taskCopy(locale);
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
            {task.completed ? <s>{task.title}</s> : <span>{task.title}</span>}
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
};
