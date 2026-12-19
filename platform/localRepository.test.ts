import { expect, it, vi } from "vitest";
import { parseSave } from "@/core/save/migrate";
import { DEFAULT_SAVE, type Save } from "@/core/save/schema";
import { createLocalRepository } from "./localRepository";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  } as unknown as Storage;
  return { data, storage };
}

const repo = (storage: Storage) =>
  createLocalRepository<Save>({ key: "save", parse: parseSave, fallback: DEFAULT_SAVE, storage, now: () => 42 });

it("round-trips a save", () => {
  const { storage } = fakeStorage();
  const changed = { ...DEFAULT_SAVE, tasks: [{ id: "a", text: "read", done: false, createdAt: 1 }] };
  repo(storage).save(changed);
  expect(repo(storage).load()).toEqual(changed);
});

it.each(["not json", '{"version":99}', '{"version":1}', "null"])("sets aside unreadable data: %s", (text) => {
  const { storage, data } = fakeStorage({ save: text });
  expect(repo(storage).load()).toBe(DEFAULT_SAVE);
  expect(data.get("save.backup-42")).toBe(text);
});

it("keeps working when storage is refused", () => {
  const { storage } = fakeStorage();
  storage.setItem = () => {
    throw new Error("full");
  };
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const repository = repo(storage);
  const changed = { ...DEFAULT_SAVE, profile: { companionId: "cat", themeId: "standard" } };
  repository.save(changed);
  expect(repository.load()).toBe(changed);
  expect(warn).toHaveBeenCalledOnce();
});
