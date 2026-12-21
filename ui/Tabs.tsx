"use client";

import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import Button from "./Button";

interface TabsProps<Id extends string> {
  label: string;
  /** Each tab's name, and a shorter one for narrow views if it needs it. */
  tabs: Record<Id, { full: string; brief?: string }>;
  current: Id;
  onChange: (id: Id) => void;
  /** Every tab's content. All are laid out at once, so the panel keeps the size of the biggest. */
  panels: Record<Id, ReactNode>;
}

/**
 * Tabs are ordinary buttons; the open one is painted as chosen. Panels share
 * one grid cell, so switching never changes the dialog's shape.
 */
export default function Tabs<Id extends string>({ label, tabs, current, onChange, panels }: TabsProps<Id>) {
  const ids = Object.keys(tabs) as Id[];
  const list = useRef<HTMLDivElement>(null);
  const prefix = useId();

  const onKeyDown = (event: KeyboardEvent) => {
    const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    event.preventDefault();
    const next = (ids.indexOf(current) + by + ids.length) % ids.length;
    onChange(ids[next]);
    (list.current?.children[next] as HTMLElement).focus();
  };

  return (
    <>
      <div
        ref={list}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex flex-wrap justify-center gap-4 px-1 pt-2 pb-3 narrow:gap-3"
      >
        {ids.map((id) => {
          const selected = id === current;
          return (
            <Button
              key={id}
              size="small"
              tone={selected ? "chosen" : "default"}
              role="tab"
              id={`${prefix}-${id}`}
              aria-selected={selected}
              aria-controls={`${prefix}-${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(id)}
            >
              {tabs[id].brief ? (
                <>
                  <span className="narrow:sr-only">{tabs[id].full}</span>
                  <span className="hidden narrow:inline" aria-hidden>
                    {tabs[id].brief}
                  </span>
                </>
              ) : (
                tabs[id].full
              )}
            </Button>
          );
        })}
      </div>
      <div className="grid">
        {ids.map((id) => (
          <div
            key={id}
            role="tabpanel"
            id={`${prefix}-${id}-panel`}
            aria-labelledby={`${prefix}-${id}`}
            inert={id !== current}
            className={`col-start-1 row-start-1 flex flex-col gap-6 pb-2 ${id === current ? "" : "invisible"}`}
          >
            {panels[id]}
          </div>
        ))}
      </div>
    </>
  );
}
