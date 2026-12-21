"use client";

import { useState, type FormEvent } from "react";
import { TASKS } from "@/content/copy";
import type { Task } from "@/core/save/schema";
import { TASK_MAX_LENGTH, addTask, inOrder, removeTask, renameTask, toggleTask } from "@/core/tasks/tasks";
import { saveStore, useSave } from "@/stores";
import Button from "@/ui/Button";

const PAPERS = ["#FFF7B1", "#C9F3F1", "#F6F3EA", "#F9CFE3"];

export function updateTasks(change: (tasks: readonly Task[]) => Task[]) {
  saveStore.getState().update((save) => ({ ...save, tasks: change(save.tasks) }));
}

/** The pinned notes. `brief` leaves out editing and removing, for the mini-window. */
export default function TaskList({ brief = false }: { brief?: boolean }) {
  const tasks = useSave((state) => state.save.tasks);
  const shown = inOrder(tasks);

  if (!shown.length) return <p className="type-body py-2 text-center">{TASKS.EMPTY}</p>;
  return (
    <ul className="flex flex-col gap-2">
      {shown.map((task) => (
        <li
          key={task.id}
          className={`flex items-center gap-3 type-body px-3 py-1 leading-snug text-wood-900 shadow-[2px_2px_0_rgb(58_38_32/0.3)] ${task.done ? "opacity-60" : ""}`}
          // A note keeps its colour for as long as it's pinned.
          style={{ background: PAPERS[task.createdAt % PAPERS.length] }}
        >
          <input
            type="checkbox"
            checked={task.done}
            aria-label={task.text}
            onChange={() => updateTasks((all) => toggleTask(all, task.id))}
            className="pixel-check pixel-box face my-2 text-base [--tone:#ffffff] [--u:3px]"
          />
          {brief ? (
            <span className={`min-w-0 flex-1 break-words ${task.done ? "line-through" : ""}`}>{task.text}</span>
          ) : (
            <TaskText task={task} />
          )}
          {!brief && (
            <button
              type="button"
              aria-label={TASKS.REMOVE(task.text)}
              onClick={() => updateTasks((all) => removeTask(all, task.id))}
              className="lift grid min-h-11 min-w-9 shrink-0 place-items-center"
            >
              <svg viewBox="0 0 5 5" shapeRendering="crispEdges" className="size-4 fill-wood-700" aria-hidden>
                <path d="M0 0h1v1h1v1h1V1h1V0h1v1H4v1H3v1h1v1h1v1H4V4H3V3H2v1H1v1H0V4h1V3h1V2H1V1H0z" />
              </svg>
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Edits in place: change the text, then press Enter or leave it. */
function TaskText({ task }: { task: Task }) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null) updateTasks((all) => renameTask(all, task.id, draft));
    setDraft(null);
  };
  return (
    <textarea
      rows={1}
      value={draft ?? task.text}
      maxLength={TASK_MAX_LENGTH}
      aria-label={`rename ${task.text}`}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        event.currentTarget.blur();
      }}
      // Grows to show the whole task.
      className={`field-sizing-content min-w-0 flex-1 resize-none bg-transparent py-2 outline-offset-0 ${task.done ? "line-through" : ""}`}
    />
  );
}

export function AddTask() {
  const [text, setText] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    updateTasks((all) => addTask(all, text, crypto.randomUUID(), Date.now()));
    setText("");
  };
  return (
    <form onSubmit={submit} className="flex items-center gap-4 p-1">
      <input
        value={text}
        maxLength={TASK_MAX_LENGTH}
        placeholder={TASKS.PLACEHOLDER}
        aria-label={TASKS.PLACEHOLDER}
        onChange={(event) => setText(event.target.value)}
        className="pixel-box h-11 min-w-0 flex-1 bg-white px-3 type-body text-wood-900 placeholder:text-wood-500 outline-offset-4"
      />
      <Button size="small" type="submit">
        {TASKS.ADD}
      </Button>
    </form>
  );
}
