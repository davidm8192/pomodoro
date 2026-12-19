"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Button from "./Button";
import Panel from "./Panel";

interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Buttons that stay in view while the content scrolls. */
  footer?: ReactNode;
  /** Shows a close button on the corner. */
  closeLabel?: string;
  wide?: boolean;
}

/**
 * A native modal dialog: focus stays inside, and Escape or clicking outside
 * closes it. When space is short only the middle scrolls.
 */
export default function Dialog({ open, title, onClose, children, footer, closeLabel, wide }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      aria-label={title}
      // The browser caps a dialog's height a little short of the window. The panel does its own.
      className={`m-auto max-h-none w-full overflow-visible bg-transparent p-3 backdrop:bg-wood-900/50 ${wide ? "max-w-xl" : "max-w-md"}`}
    >
      {open && (
        <Panel className="relative flex max-h-[calc(100dvh-1.5rem)] flex-col font-pixelify">
          <h2 className="px-10 pt-6 pb-2 text-center text-3xl leading-tight font-bold tracking-widest short:pt-3 short:text-2xl">
            {title}
          </h2>
          {closeLabel && (
            <Button
              size="icon"
              tone="dark"
              aria-label={closeLabel}
              onClick={onClose}
              className="absolute! top-2 right-2"
            >
              <svg viewBox="0 0 7 7" shapeRendering="crispEdges" className="size-5 fill-panel" aria-hidden>
                <path d="M0 0h2v1h1v1h1V1h1V0h2v2H6v1H5v1h1v1h1v2H5V6H4V5H3v1H2v1H0V5h1V4h1V3H1V2H0z" />
              </svg>
            </Button>
          )}
          <div className="pixel-scroll flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-8 py-3 narrow:px-5">
            {children}
          </div>
          {footer && <div className="flex flex-wrap justify-center gap-6 px-6 pt-3 pb-6 short:pt-2 short:pb-3">{footer}</div>}
        </Panel>
      )}
    </dialog>
  );
}
