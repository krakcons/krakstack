import { Button } from "@effect/ui-kit";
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

export const TaskList = TaskListDefinition
  .make({
    ...taskListBehavior,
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
  })
  .pipe(provideTaskList);
