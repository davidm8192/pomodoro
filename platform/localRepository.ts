import type { Repository } from "@/core/save/repository";

interface Options<T> {
  key: string;
  parse: (raw: unknown) => T | null;
  fallback: T;
  storage?: Storage;
  now?: () => number;
}

/** Browser storage, kept in step between tabs. */
export function createLocalRepository<T>({
  key,
  parse,
  fallback,
  storage = window.localStorage,
  now = Date.now,
}: Options<T>): Repository<T> {
  // Holds the value when the browser refuses to store it (private mode, full disk).
  let unsaved: { value: T } | null = null;

  const read = (text: string | null): T | null => {
    if (text === null) return null;
    try {
      return parse(JSON.parse(text));
    } catch {
      return null;
    }
  };

  return {
    load() {
      if (unsaved) return unsaved.value;
      let text: string | null;
      try {
        text = storage.getItem(key);
      } catch {
        return fallback;
      }
      const value = read(text);
      if (value !== null) return value;
      if (text !== null) {
        // Never throw away something we can't read: set it aside first.
        try {
          storage.setItem(`${key}.backup-${now()}`, text);
          storage.removeItem(key);
        } catch {
          // Leaving the original in place is the next best thing.
        }
      }
      return fallback;
    },
    save(value) {
      try {
        storage.setItem(key, JSON.stringify(value));
        unsaved = null;
      } catch (error) {
        unsaved = { value };
        console.warn(`Could not save "${key}". Changes last until this tab closes.`, error);
      }
    },
    subscribe(listener) {
      const onStorage = (event: StorageEvent) => {
        if (event.key !== key || event.newValue === null) return;
        const value = read(event.newValue);
        if (value !== null) listener(value);
      };
      window.addEventListener("storage", onStorage);
      return () => window.removeEventListener("storage", onStorage);
    },
  };
}
