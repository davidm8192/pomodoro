"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";

/** A titled group of controls. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h3 id={id} className="text-center text-2xl leading-none font-bold tracking-widest">
        {title}
      </h3>
      {children}
    </section>
  );
}

export const Hint = ({ children }: { children: ReactNode }) => <p className="text-center text-base">{children}</p>;

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

/** A typed whole number. Settles to the nearest allowed value when the user leaves it. */
export function NumberField({ label, value, min, max, onChange }: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const commit = () => {
    if (draft !== null && draft !== "") onChange(clamp(Number(draft)));
    setDraft(null);
  };

  return (
    <label className="flex min-w-0 flex-1 flex-col items-center gap-2">
      <span className="text-lg leading-none tracking-wider">
        {label}
        <span className="sr-only">{`, ${min} to ${max}`}</span>
      </span>
      <input
        inputMode="numeric"
        autoComplete="off"
        value={draft ?? value}
        onFocus={(event) => event.target.select()}
        onChange={(event) => setDraft(event.target.value.replace(/\D/g, "").slice(0, 3))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault();
          setDraft(null);
          onChange(clamp((draft ? Number(draft) : value) + (event.key === "ArrowUp" ? 1 : -1)));
        }}
        className="pixel-box h-16 w-full max-w-28 bg-field text-center font-press-start text-2xl text-ink-soft [--edge:var(--ink-soft)] short:h-12 short:text-xl"
      />
    </label>
  );
}

interface ToggleProps extends Omit<ComponentProps<"input">, "onChange" | "type"> {
  label: string;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, onChange, ...props }: ToggleProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-4 text-xl leading-tight">
      <input
        type="checkbox"
        onChange={(event) => onChange(event.target.checked)}
        className="pixel-check pixel-box face [--tone:var(--field)]"
        {...props}
      />
      {label}
    </label>
  );
}

interface SelectProps {
  label: string;
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
  /** Hides the label when a heading already says it. Screen readers still hear it. */
  labelHidden?: boolean;
}

export function Select({ label, value, options, onChange, labelHidden }: SelectProps) {
  return (
    <label className="flex min-h-11 min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xl">
      <span className={labelHidden ? "sr-only" : ""}>{label}</span>
      <span className={`relative ${labelHidden ? "w-full" : "w-64 max-w-full"}`}>
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="pixel-box face h-11 w-full cursor-pointer appearance-none bg-(--face) pr-10 pl-4 text-ink-soft [--edge:var(--ink-soft)] [--tone:var(--field)]"
        >
          {Object.entries(options).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 7 4"
          shapeRendering="crispEdges"
          className="pointer-events-none absolute top-1/2 right-3 h-3 w-5 -translate-y-1/2 fill-ink-soft"
          aria-hidden
        >
          <path d="M0 0h7v1H6v1H5v1H4v1H3V3H2V2H1V1H0z" />
        </svg>
      </span>
    </label>
  );
}
