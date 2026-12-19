"use client";

import { createContext, useContext, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { WORLD } from "@/content/scenes";
import { fit, fitCloseUp, type Fit, type Focus } from "./fit";

type View = Pick<Fit, "visible" | "devicePixels">;

const ViewContext = createContext<View>({ visible: { from: 0, to: WORLD.w }, devicePixels: 1 });

/** How the world is currently shown: which columns are on screen, and at what scale. */
export const useView = () => useContext(ViewContext);

interface StageProps {
  focus?: Focus;
  /** Shows just this part of the world, as large as it will go. */
  closeUp?: { x: number; y: number; w: number; h: number };
  /** Colour of the light on the world, from the theme. */
  light?: string;
  /** Placed on the pixel grid, inside the 320×180 world. */
  world: ReactNode;
  /** Ordinary interface laid over the whole stage. It can still read --px. */
  children?: ReactNode;
}

/**
 * Fills its parent, fits the world to it, and is the size container that
 * `narrow:`, `short:` and `tiny:` respond to. Sizes come from this element, not
 * the browser window, so the same views work in a floating window too.
 */
export default function Stage({ focus, closeUp, light, world, children }: StageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ width: number; height: number; dpr: number } | null>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    const view = element?.ownerDocument.defaultView;
    if (!element || !view) return;
    const measure = () =>
      setBox({ width: element.clientWidth, height: element.clientHeight, dpr: view.devicePixelRatio });
    measure();
    // The element's own window: when this page is hidden, its observers stop, but
    // a floating window's keep going.
    const observer = new view.ResizeObserver(measure);
    observer.observe(element);
    view.addEventListener("resize", measure); // also fires when browser zoom changes
    return () => {
      observer.disconnect();
      view.removeEventListener("resize", measure);
    };
  }, []);

  const size =
    box &&
    (closeUp ? fitCloseUp(box.width, box.height, box.dpr, closeUp) : fit(box.width, box.height, box.dpr, focus));

  return (
    <div
      ref={ref}
      className="@container-size/stage relative size-full overflow-clip"
      style={{ "--px": `${size?.px ?? 1}px` } as CSSProperties}
    >
      {size && (
        <ViewContext value={size}>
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
          {light && (
            <div className="pointer-events-none absolute inset-0 mix-blend-multiply" style={{ background: light }} />
          )}
          {children}
        </ViewContext>
      )}
    </div>
  );
}
