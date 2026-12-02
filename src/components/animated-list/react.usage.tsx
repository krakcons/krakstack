import { AnimatedList } from "@krak-stack/registry/animated-list/react";
import { useState } from "react";

type Task = { id: string; title: string };

export const TaskList = ({ initialTasks }: { initialTasks: Task[] }) => {
  const [tasks, setTasks] = useState(initialTasks);

  return (
    <AnimatedList
      items={tasks}
      getKey={(task) => task.id}
      getItemLabel={(task) => task.title}
      onReorder={setTasks}
      label="Tasks"
      itemClassName="flex items-center gap-3 rounded-lg border p-3"
    >
      {(task) => <span>{task.title}</span>}
    </AnimatedList>
  );
};
