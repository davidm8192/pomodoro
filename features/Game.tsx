"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { COMPANIONS, DEFAULT_COMPANION } from "@/content/companions";
import { APP_TITLE } from "@/content/copy";
import { SCENES } from "@/content/scenes";
import { DEFAULT_THEME, THEMES } from "@/content/themes";
import type { CompanionPose, SceneId } from "@/content/types";
import type { TimerState } from "@/core/timer/types";
import { applyLook } from "@/platform/applyLook";
import { setPageTitle } from "@/platform/pageTitle";
import { startTicker } from "@/platform/ticker";
import { timerStore, useSave, useTimer } from "@/stores";
import { useUi } from "@/stores/ui";
import { useCalmMotion } from "@/stores/useCalmMotion";
import DoorTransition from "@/world/DoorTransition";
import SceneView from "@/world/SceneView";
import Stage from "@/world/Stage";
import { startAlerts } from "./alerts";
import CabinHud from "./hud/CabinHud";
import TimerSign from "./hud/TimerSign";
import Menu from "./menu/Menu";
import MiniWindow from "./miniwindow/MiniWindow";
import { prepareMiniWindow } from "./miniwindow/control";
import SettingsDialog from "./settings/SettingsDialog";
import TasksDialog from "./tasks/TasksDialog";
import { clockText, statusText } from "./timerText";
import { useInteractions } from "./useInteractions";

const homeFor = (timer: TimerState): SceneId => (timer.status === "idle" ? "outside" : "cabin");

// Catch up with time that passed while the page was closed, and begin in the
// right place, before anything is drawn.
timerStore.getState().tick();
useUi.setState({ scene: homeFor(timerStore.getState().timer) });

function poseFor(timer: TimerState): CompanionPose {
  if (timer.status === "complete") return "celebrate";
  return "phase" in timer && timer.phase === "focus" ? "study" : "break";
}

/** Keeps the clock running, the tab title current, and the scene matched to the timer. */
function useTimerEffects() {
  useEffect(() => {
    const showTitle = () => {
      const { timer, now } = timerStore.getState();
      const parts = [clockText(timer, now), statusText(timer)].filter(Boolean);
      setPageTitle(parts.length ? parts.join(" · ") : APP_TITLE);
    };
    const beat = () => {
      const { timer, tick } = timerStore.getState();
      if (timer.status === "running") tick();
      // Checked on every beat because Next puts its own title back after loading.
      showTitle();
    };
    const stopTicker = startTicker(beat);
    document.addEventListener("visibilitychange", beat);

    showTitle();
    const stopTitle = timerStore.subscribe(showTitle);
    return () => {
      stopTicker();
      stopTitle();
      document.removeEventListener("visibilitychange", beat);
    };
  }, []);

  const home = useTimer((state) => homeFor(state.timer));
  useEffect(() => useUi.getState().travel(home), [home]);
}

export default function Game() {
  useTimerEffects();
  const calm = useCalmMotion();
  const timer = useTimer((state) => state.timer);
  const interact = useInteractions();
  const scene = useUi((state) => state.scene);
  const { companionId, themeId } = useSave((state) => state.save.profile);
  const layout = useSave((state) => state.save.rooms[scene]);
  const companion = COMPANIONS[companionId] ?? DEFAULT_COMPANION;

  const theme = THEMES[themeId] ?? DEFAULT_THEME;
  const readableFont = useSave((state) => state.save.settings.readableFont);

  useEffect(() => applyLook({ theme, readableFont }, document.documentElement), [theme, readableFont]);
  useEffect(startAlerts, []);
  useEffect(prepareMiniWindow, []);

  return (
    <MotionConfig reducedMotion={calm ? "always" : "never"}>
      <div className="h-dvh">
        <Stage
          focus={SCENES[scene].focus}
          light={theme.light}
          world={
            <SceneView
              scene={SCENES[scene]}
              layout={layout}
              companion={companion}
              pose={poseFor(timer)}
              interact={interact}
              displays={{ timer: <TimerSign /> }}
            />
          }
        >
          {scene === "outside" ? <Menu companion={companion} /> : <CabinHud />}
          <SettingsDialog />
          <TasksDialog />
        </Stage>
      </div>
      <MiniWindow theme={theme} readableFont={readableFont} companion={companion} pose={poseFor(timer)} />
      <DoorTransition />
    </MotionConfig>
  );
}
