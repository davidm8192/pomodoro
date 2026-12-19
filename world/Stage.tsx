"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { WORLD } from "@/content/scenes";

interface StageProps {
  /** Placed on the pixel grid, inside the 320×180 world. */
  world: ReactNode;
  /** Ordinary interface laid over the whole stage. It can still read --px. */
  children?: ReactNode;
}

interface Fit {
  px: number;
  left: number;
  top: number;
}

/** The largest scale at which one art pixel is a whole number of device pixels. */
function fit(width: number, height: number, dpr: number): Fit {
  const devicePixels = Math.max(1, Math.floor(Math.min((width * dpr) / WORLD.w, (height * dpr) / WORLD.h)));
  const px = devicePixels / dpr;
  const snap = (value: number) => Math.round(value * dpr) / dpr;
  return { px, left: snap((width - WORLD.w * px) / 2), top: snap((height - WORLD.h * px) / 2) };
}

export default function Stage({ world, children }: StageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Fit | null>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    const view = element?.ownerDocument.defaultView;
    if (!element || !view) return;
    const measure = () => setSize(fit(element.clientWidth, element.clientHeight, view.devicePixelRatio));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    view.addEventListener("resize", measure); // also fires when browser zoom changes
    return () => {
      observer.disconnect();
      view.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="relative h-dvh w-full overflow-clip"
      style={{ "--px": `${size?.px ?? 1}px` } as CSSProperties}
    >
      {size && (
        <>
          <div
            className="absolute"
            style={{
              left: size.left,
              top: size.top,
              width: `calc(${WORLD.w} * var(--px))`,
              height: `calc(${WORLD.h} * var(--px))`,
            }}
          >
            {world}
          </div>
          {children}
        </>
      )}
    </div>
  );
}
