"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Panel from "./Panel";

interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A native modal dialog: focus stays inside and Escape closes it. */
export default function Dialog({ open, title, onClose, children }: DialogProps) {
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
      aria-label={title}
      className="m-auto max-w-md bg-transparent p-2 backdrop:bg-wood-900/50"
    >
      <Panel className="flex flex-col items-center gap-4 p-8 text-center narrow:p-5 font-pixelify">
        <h2 className="text-3xl font-bold tracking-widest">{title}</h2>
        {children}
      </Panel>
    </dialog>
  );
}
