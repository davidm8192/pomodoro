"use client";

import { SETTINGS, TASKS } from "@/content/copy";
import { clearDone } from "@/core/tasks/tasks";
import { useSave } from "@/stores";
import { useUi } from "@/stores/ui";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import TaskList, { AddTask, updateTasks } from "./TaskList";

export default function TasksDialog() {
  const open = useUi((state) => state.dialog === "tasks");
  const close = useUi((state) => state.closeDialog);
  const anyDone = useSave((state) => state.save.tasks.some((task) => task.done));

  return (
    <Dialog
      open={open}
      title={TASKS.TITLE}
      onClose={close}
      closeLabel="close tasks"
      wide
      footer={
        <>
          {anyDone && (
            <Button size="small" onClick={() => updateTasks(clearDone)}>
              {TASKS.CLEAR}
            </Button>
          )}
          <Button size="small" onClick={close}>
            {SETTINGS.DONE}
          </Button>
        </>
      }
    >
      <AddTask />
      <TaskList />
    </Dialog>
  );
}
