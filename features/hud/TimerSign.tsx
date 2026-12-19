"use client";

import { TIMER } from "@/content/copy";
import { useTimer } from "@/stores";
import { px } from "@/world/Sprite";
import { clockText, statusText } from "../timerText";

/** The countdown on the wooden sign. Font sizes are multiples of 8 art pixels, the font's own grid. */
export default function TimerSign() {
  const clock = useTimer((state) => clockText(state.timer, state.now));
  const status = useTimer((state) => statusText(state.timer));
  const session = useTimer(({ timer }) => ("round" in timer ? TIMER.SESSION(timer.round, timer.plan.sessions) : ""));

  return (
    <div
      role="timer"
      aria-label={[clock, status, session].filter(Boolean).join(", ")}
      // Above the theme's light, so the digits glow at night.
      className="absolute inset-x-0 z-[1] flex flex-col items-center font-press-start leading-none text-[#FFF7B1]"
      style={{ top: px(18) }}
    >
      {clock ? (
        <>
          <span style={{ fontSize: px(24), textShadow: `0 ${px(1)} 0 var(--wood-500)` }}>{clock}</span>
          <span className="text-wood-200 uppercase" style={{ fontSize: px(8), marginTop: px(2) }}>
            {status}
          </span>
        </>
      ) : (
        <span className="uppercase" style={{ fontSize: px(16), marginTop: px(10) }}>
          {status}
        </span>
      )}
    </div>
  );
}
