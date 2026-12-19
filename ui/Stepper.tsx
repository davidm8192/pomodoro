"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

interface StepperProps {
  label: string;
  value: number;
  options: readonly number[];
  /** The shorter word is used when the value box is small. */
  unit?: { full: string; brief: string };
  onChange: (value: number) => void;
}

const slide = {
  enter: (direction: number) => ({ x: direction * 100, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction * -100, opacity: 0 }),
};

/** Stepped, outlined arrow drawn on a 7×11 grid. */
function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 7 11"
      shapeRendering="crispEdges"
      className={`h-11 w-7 short:h-[33px] short:w-[21px] ${flip ? "-scale-x-100" : ""}`}
      aria-hidden
    >
      <path
        className="fill-wood-900"
        d="M0 0h2v1h1v1h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1v1h-1v1H0z"
      />
      <path className="fill-(--face) transition-[fill] duration-120" d="M1 1h1v1h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1v1H1z" />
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

  const arrowClass = "lift face [--tone:var(--field)] grid shrink-0 place-items-center p-1 min-h-11 min-w-9";

  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-full flex-col items-center gap-1 text-ink short:flex-row short:justify-between short:gap-3"
    >
      <span className="font-pixelify text-2xl leading-none tracking-widest short:text-xl short:narrow:tracking-wide">
        {label}
      </span>
      <div className="flex w-full items-center justify-center gap-4 short:w-auto short:gap-2">
        <button type="button" aria-label={`Previous ${label}`} onClick={() => step(-1)} className={arrowClass}>
          <Arrow flip />
        </button>
        <div
          aria-live="polite"
          className="@container/value pixel-box relative h-16 w-full max-w-60 overflow-clip bg-field text-ink-soft [--edge:var(--ink-soft)] short:h-9 short:w-40 short:narrow:w-[clamp(3rem,40cqw-5rem,10rem)]"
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
              className="absolute inset-0 flex flex-col items-center justify-center gap-1 short:flex-row short:gap-2"
            >
              <span className="font-press-start text-3xl leading-none short:text-xl">{value}</span>
              {unit && (
                <>
                  <span className="sr-only">{unit.full}</span>
                  <span
                    aria-hidden
                    className="hidden font-pixelify text-lg leading-none @min-[5rem]/value:inline short:text-base"
                  >
                    <span className="hidden @min-[8.5rem]/value:inline">{unit.full}</span>
                    <span className="@min-[8.5rem]/value:hidden">{unit.brief}</span>
                  </span>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <button type="button" aria-label={`Next ${label}`} onClick={() => step(1)} className={arrowClass}>
          <Arrow />
        </button>
      </div>
    </div>
  );
}
