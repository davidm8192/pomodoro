"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";

interface TabsProps<Id extends string> {
  label: string;
  tabs: Record<Id, string>;
  current: Id;
  onChange: (id: Id) => void;
  children: ReactNode;
}

export default function Tabs<Id extends string>({ label, tabs, current, onChange, children }: TabsProps<Id>) {
  const ids = Object.keys(tabs) as Id[];
  const list = useRef<HTMLDivElement>(null);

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
      <div ref={list} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex justify-center gap-3 p-1">
        {ids.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={id === current}
            tabIndex={id === current ? 0 : -1}
            onClick={() => onChange(id)}
            className={`face min-h-11 bg-(--face) px-4 text-lg tracking-wider whitespace-nowrap narrow:px-2.5 narrow:tracking-normal ${
              id === current ? "pixel-box font-bold [--tone:var(--button)]" : "[--tone:var(--panel)]"
            }`}
          >
            {tabs[id]}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tabs[current]} className="flex flex-col gap-6 pb-2">
        {children}
      </div>
    </>
  );
}
