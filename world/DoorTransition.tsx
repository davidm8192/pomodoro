"use client";

import { motion } from "motion/react";
import { useCalmMotion } from "@/stores/useCalmMotion";
import { useUi } from "@/stores/ui";

/** Two wooden doors that shut, let the scene change behind them, and open again. */
export default function DoorTransition() {
  const closed = useUi((state) => state.nextScene !== null);
  const arrive = useUi((state) => state.arrive);
  const calm = useCalmMotion();

  if (calm) {
    return (
      <motion.div
        aria-hidden
        className={`fixed inset-0 z-40 bg-wood-900 ${closed ? "" : "pointer-events-none"}`}
        initial={false}
        animate={{ opacity: closed ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        onAnimationComplete={() => closed && arrive()}
      />
    );
  }

  return (
    <div aria-hidden className={`fixed inset-0 z-40 overflow-clip ${closed ? "" : "pointer-events-none"}`}>
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          className={`absolute inset-y-0 w-1/2 bg-wood-500 ${side === "left" ? "left-0" : "right-0"}`}
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, var(--wood-700) 0 4px, var(--wood-400) 4px 8px, transparent 8px 96px)",
            boxShadow: `inset ${side === "left" ? "-" : ""}12px 0 0 var(--wood-900), inset 0 0 0 4px var(--wood-900)`,
          }}
          initial={false}
          animate={{ x: closed ? "0%" : side === "left" ? "-101%" : "101%" }}
          transition={{ duration: closed ? 0.32 : 0.45, delay: closed ? 0 : 0.12, ease: closed ? "easeIn" : "easeOut" }}
          onAnimationComplete={() => closed && side === "left" && arrive()}
        >
          <span
            className={`absolute top-1/2 size-8 border-4 border-wood-900 bg-wood-200 ${side === "left" ? "right-8" : "left-8"}`}
          />
        </motion.div>
      ))}
    </div>
  );
}
