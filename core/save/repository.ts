/**
 * Where a piece of state lives. The browser version is in platform/. Account
 * sync can later wrap it without the stores noticing.
 */
export interface Repository<T> {
  load(): T;
  save(value: T): void;
  /** Called when another tab changes the value. Returns an unsubscribe. */
  subscribe(listener: (value: T) => void): () => void;
}
