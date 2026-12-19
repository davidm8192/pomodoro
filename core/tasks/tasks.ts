import type { Task } from "../save/schema";

export const TASK_MAX_LENGTH = 120;

const tidy = (text: string) => text.trim().replace(/\s+/g, " ").slice(0, TASK_MAX_LENGTH);

export function addTask(tasks: readonly Task[], text: string, id: string, now: number): Task[] {
  const clean = tidy(text);
  return clean ? [...tasks, { id, text: clean, done: false, createdAt: now }] : [...tasks];
}

export function toggleTask(tasks: readonly Task[], id: string): Task[] {
  return tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
}

/** Clearing the text leaves the task as it was. Deleting is its own action. */
export function renameTask(tasks: readonly Task[], id: string, text: string): Task[] {
  const clean = tidy(text);
  return tasks.map((task) => (task.id === id && clean ? { ...task, text: clean } : task));
}

export function removeTask(tasks: readonly Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function clearDone(tasks: readonly Task[]): Task[] {
  return tasks.filter((task) => !task.done);
}

/** Open tasks first, in the order they were added. */
export function inOrder(tasks: readonly Task[]): Task[] {
  return [...tasks.filter((task) => !task.done), ...tasks.filter((task) => task.done)];
}
