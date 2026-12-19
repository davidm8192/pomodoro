"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { MENU, MINI, TIMER } from "@/content/copy";
import { ICONS } from "@/content/items";
import { SCENES } from "@/content/scenes";
import type { Theme } from "@/content/themes";
import type { CompanionDef, CompanionPose } from "@/content/types";
import { MINI_WINDOW_VIEWS } from "@/core/save/schema";
import { applyLook } from "@/platform/applyLook";
import { timerStore, useSave, useTimer } from "@/stores";
import { useUi } from "@/stores/ui";
import Button from "@/ui/Button";
import SceneView from "@/world/SceneView";
import Stage from "@/world/Stage";
import { closeUpOf } from "@/world/closeUp";
import { interactionFor, toggleTimer } from "../behaviors";
import IconButton from "../IconButton";
import TaskList, { AddTask } from "../tasks/TaskList";
import { clockText, skipText, statusText, toggleText } from "../timerText";
import { changeMiniWindowView } from "./control";

interface MiniWindowProps {
  theme: Theme;
  readableFont: boolean;
  companion: CompanionDef;
  pose: CompanionPose;
}

/** Renders into the floating window while one is open. It shares this page's state. */
export default function MiniWindow(props: MiniWindowProps) {
  const mini = useUi((state) => state.miniWindow);
  const root = mini?.kind === "document" ? mini.window.document : null;
  const { theme, readableFont } = props;

  useEffect(() => {
    if (root) applyLook({ theme, readableFont }, root.documentElement);
  }, [root, theme, readableFont]);

  return root && createPortal(<MiniView {...props} />, root.body);
}

function MiniView({ theme, companion, pose }: MiniWindowProps) {
  const timer = useTimer((state) => state.timer);
  const view = useSave((state) => state.save.settings.miniWindowView);
  const plan = useSave((state) => state.save.settings.plan);
  const layout = useSave((state) => state.save.rooms.cabin);
  const toggle = toggleText(timer);
  const skip = skipText(timer);
  const nextView = MINI_WINDOW_VIEWS[(MINI_WINDOW_VIEWS.indexOf(view) + 1) % MINI_WINDOW_VIEWS.length];

  return (
    <div className="@container-size/stage h-dvh w-full overflow-clip [--focus:#FFF7B1] bg-wood-900 font-pixelify">
      <div className="flex h-full flex-col">
        <MiniClock alone={view === "clock"} />
        {view === "companion" && (
          <div className="min-h-0 flex-1 border-y-4 border-wood-700 [@container_stage_(height<8.5rem)]:hidden">
            <Stage
              closeUp={closeUpOf(SCENES.cabin, layout)}
              light={theme.light}
              world={
                <SceneView
                  scene={SCENES.cabin}
                  layout={layout}
                  companion={companion}
                  pose={pose}
                  interact={(behavior) => (behavior === "clock" ? interactionFor("clock", timer) : undefined)}
                />
              }
            />
          </div>
        )}
        {view === "tasks" && (
          <div className="pixel-scroll flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto border-y-4 border-wood-700 bg-[#C79A5E] [--focus:var(--wood-900)] p-2 text-wood-900 [@container_stage_(height<8.5rem)]:hidden">
            <AddTask />
            <TaskList brief />
          </div>
        )}
        {/* Gives way, with the view above, when the window is squeezed, so the clock is always readable. */}
        <div className="flex shrink-0 items-center justify-center gap-5 p-3 [--edge:var(--wood-500)] [@container_stage_(height<7rem)]:hidden">
          {toggle && (
            <Button size="small" onClick={toggleTimer}>
              {toggle}
            </Button>
          )}
          {skip && (
            <Button size="small" aria-label={skip} onClick={() => timerStore.getState().skip()}>
              {TIMER.SKIP}
            </Button>
          )}
          {(timer.status === "idle" || timer.status === "complete") && (
            <Button size="small" onClick={() => timerStore.getState().start(plan)}>
              {MENU.START}
            </Button>
          )}
          <IconButton
            icon={ICONS.view}
            label={`${MINI.NEXT_VIEW}: ${MINI.VIEWS[nextView]}`}
            onClick={() => changeMiniWindowView(nextView)}
          />
        </div>
      </div>
    </div>
  );
}

// Multiples of 8px, the digits' own grid, stepping up as the window widens.
const SHORT_CLOCK =
  "text-[32px] [@container_stage_(width>=16.5rem)_and_(height>=5rem)]:text-[48px] [@container_stage_(width>=22rem)_and_(height>=9rem)]:text-[64px]";
const LONG_CLOCK =
  "text-[24px] [@container_stage_(width>=16.5rem)]:text-[32px] [@container_stage_(width>=23rem)_and_(height>=5rem)]:text-[48px]";

function MiniClock({ alone }: { alone: boolean }) {
  const clock = useTimer((state) => clockText(state.timer, state.now));
  const status = useTimer((state) => statusText(state.timer) || TIMER.STUDY_READY);
  const session = useTimer(({ timer }) => ("round" in timer ? `${timer.round}/${timer.plan.sessions}` : ""));

  return (
    <div
      role="timer"
      aria-label={[clock, status].filter(Boolean).join(", ")}
      className={`flex flex-col items-center justify-center gap-1.5 px-2 pt-3 pb-1 [@container_stage_(height<4.5rem)]:py-0 font-press-start leading-none text-[#FFF7B1] ${alone ? "min-h-0 flex-1" : "shrink-0 pb-3 [@container_stage_(height<8.5rem)]:flex-1"}`}
    >
      {clock && <span className={clock.length > 5 ? LONG_CLOCK : SHORT_CLOCK}>{clock}</span>}
      <span className="text-center font-pixelify text-base leading-none tracking-wider text-wood-200 [@container_stage_(height<4.5rem)]:hidden">
        {status}
        {session && ` ${session}`}
      </span>
    </div>
  );
}
