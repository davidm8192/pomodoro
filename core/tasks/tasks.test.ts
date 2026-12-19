import { expect, it } from "vitest";
import { TASK_MAX_LENGTH, addTask, clearDone, inOrder, removeTask, renameTask, toggleTask } from "./tasks";

const two = addTask(addTask([], "read  chapter 3 ", "a", 1), "notes", "b", 2);

it("adds tidy tasks and ignores empty ones", () => {
  expect(two.map((t) => t.text)).toEqual(["read chapter 3", "notes"]);
  expect(addTask(two, "   ", "c", 3)).toEqual(two);
  expect(addTask([], "x".repeat(500), "c", 3)[0].text).toHaveLength(TASK_MAX_LENGTH);
});

it("ticks, renames, removes and clears", () => {
  const ticked = toggleTask(two, "a");
  expect(ticked.map((t) => t.done)).toEqual([true, false]);
  expect(inOrder(ticked).map((t) => t.id)).toEqual(["b", "a"]);
  expect(clearDone(ticked).map((t) => t.id)).toEqual(["b"]);
  expect(renameTask(two, "a", "essay")[0].text).toBe("essay");
  expect(renameTask(two, "a", " ")[0].text).toBe("read chapter 3");
  expect(removeTask(two, "a").map((t) => t.id)).toEqual(["b"]);
});
