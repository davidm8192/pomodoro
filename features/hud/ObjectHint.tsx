"use client";

import { AnimatePresence, motion } from "motion/react";
import { useUi } from "@/stores/ui";

/**
 * Names whatever the pointer or keyboard rests on, quietly, from a corner.
 * Objects don't wear labels, so the room keeps its secrets until you look.
 * Screen readers get each object's own name instead, so this is hidden from them.
 */
export default function ObjectHint({ className = "" }: { className?: string }) {
  const hint = useUi((state) => state.hint);

  return (
    <div aria-hidden className={`pointer-events-none ${className}`}>
      <AnimatePresence>
        {hint && (
          <motion.div
            key={hint.source}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12, ease: (t) => (t < 0.5 ? 0 : 1) }}
            className="pixel-box flex max-w-64 flex-col items-end gap-1 bg-wood-900/90 px-3 py-2 text-right leading-tight"
          >
            <span className="type-body tracking-widest text-wood-300">{hint.name}</span>
            {hint.action && <span className="type-body text-panel">{hint.action}</span>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
