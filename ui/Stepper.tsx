"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

interface StepperProps {
  label: string;
  value: number;
  options: readonly number[];
  unit?: string;
  onChange: (value: number) => void;
}

const slide = {
  enter: (direction: number) => ({ x: direction * 100, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction * -100, opacity: 0 }),
};

/** Stepped, outlined arrow drawn on an 8×11 grid. */
function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 8 11"
      shapeRendering="crispEdges"
      className={`h-11 w-8 ${flip ? "-scale-x-100" : ""}`}
      aria-hidden
    >
      <path
        className="fill-wood-900"
        d="M0 0h2v1h1v1h1v1h1v1h1v1h2v1h-2v1h-1v1h-1v1h-1v1h-1v1H0z"
      />
      <path className="fill-field" d="M1 1h1v1h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1v1H1z" />
    </svg>
  );
}

export default function Stepper({ label, value, options, unit, onChange }: StepperProps) {
  const [direction, setDirection] = useState(1);

  const step = (by: 1 | -1) => {
    // A saved value may not be one of the options, so step from the nearest.
    const nearest = options.reduce(
      (best, option, i) => (Math.abs(option - value) < Math.abs(options[best] - value) ? i : best),
      0,
    );
    setDirection(by);
    onChange(options[(nearest + by + options.length) % options.length]);
  };

  return (
    <div role="group" aria-label={label} className="flex flex-col items-center gap-1 text-ink">
      <span className="font-pixelify text-2xl leading-none tracking-widest">{label}</span>
      <div className="flex items-center gap-4">
        <button type="button" aria-label={`Previous ${label}`} onClick={() => step(-1)} className="lift p-1">
          <Arrow flip />
        </button>
        <div
          aria-live="polite"
          className="pixel-box relative h-16 w-60 overflow-clip bg-field text-ink-soft [--edge:var(--ink-soft)]"
        >
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={value}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.15 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-1"
            >
              <span className="font-press-start text-3xl leading-none">{value}</span>
              {unit && <span className="font-pixelify text-lg leading-none">{unit}</span>}
            </motion.div>
          </AnimatePresence>
        </div>
        <button type="button" aria-label={`Next ${label}`} onClick={() => step(1)} className="lift p-1">
          <Arrow />
        </button>
      </div>
    </div>
  );
}
