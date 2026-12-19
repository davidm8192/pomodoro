import { createStore } from "zustand/vanilla";
import type { Repository } from "@/core/save/repository";
import type { Save } from "@/core/save/schema";

export interface SaveStore {
  save: Save;
  /** Applies a change on top of the latest stored save, which another tab may have moved on. */
  update(change: (save: Save) => Save): void;
}

export function createSaveStore(repository: Repository<Save>) {
  const store = createStore<SaveStore>((set) => ({
    save: repository.load(),
    update(change) {
      const current = repository.load();
      const next = change(current);
      if (next !== current) repository.save(next);
      set({ save: next });
    },
  }));
  repository.subscribe((save) => store.setState({ save }));
  return store;
}
