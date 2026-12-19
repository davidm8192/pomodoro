import type { BehaviorId } from "@/content/types";
import { useSave, useTimer } from "@/stores";
import { useUi } from "@/stores/ui";
import { interactionFor } from "./behaviors";

/** Looks up what objects offer, and updates when anything that affects it changes. */
export function useInteractions() {
  const timer = useTimer((state) => state.timer);
  useSave((state) => state.save.tasks);
  useUi((state) => state.miniWindow);
  return (behavior: BehaviorId) => interactionFor(behavior, timer);
}

export const useInteraction = (behavior: BehaviorId) => useInteractions()(behavior);
