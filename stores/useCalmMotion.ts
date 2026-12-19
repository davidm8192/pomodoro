import { useSyncExternalStore } from "react";
import { useSave } from ".";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True when the user wants little or no movement, from the app's setting or the system's. */
export function useCalmMotion(): boolean {
  const setting = useSave((state) => state.save.settings.motion);
  const system = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches);
  return setting === "system" ? system : setting === "reduced";
}
