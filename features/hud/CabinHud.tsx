"use client";

import { EXIT_DIALOG, TIMER } from "@/content/copy";
import { timerStore, useTimer } from "@/stores";
import { useUi } from "@/stores/ui";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import { requestExit, toggleTimer } from "../behaviors";
import { skipText, statusText, toggleText } from "../timerText";

/** Plain buttons for everything the room's objects do, plus spoken phase changes. */
export default function CabinHud() {
  const timer = useTimer((state) => state.timer);
  const dialogOpen = useUi((state) => state.exitDialogOpen);
  const setDialogOpen = useUi((state) => state.setExitDialogOpen);
  const toggle = toggleText(timer);
  const skip = skipText(timer);

  return (
    <>
      <p role="status" className="sr-only">
        {statusText(timer)}
      </p>
      <div className="absolute inset-x-0 bottom-6 z-20 flex flex-wrap items-center justify-center gap-x-6 gap-y-4 px-4 narrow:gap-x-4 short:bottom-3">
        {"round" in timer && (
          <p className="pixel-box bg-wood-900 px-4 py-1.5 font-pixelify text-lg tracking-wider text-panel narrow:px-3 narrow:text-base short:narrow:sr-only">
            {TIMER.SESSION(timer.round, timer.plan.sessions)}
          </p>
        )}
        {toggle && (
          <Button size="small" onClick={toggleTimer}>
            {toggle}
          </Button>
        )}
        {skip && (
          <Button size="small" aria-label={skip} onClick={() => timerStore.getState().skip()}>
            <span className="narrow:hidden">{skip}</span>
            <span className="hidden narrow:inline">{TIMER.SKIP}</span>
          </Button>
        )}
        <Button size="small" onClick={requestExit}>
          {timer.status === "complete" ? TIMER.HOME : TIMER.EXIT}
        </Button>
      </div>
      <Dialog open={dialogOpen} title={EXIT_DIALOG.TITLE} onClose={() => setDialogOpen(false)}>
        <p className="text-xl">{EXIT_DIALOG.BODY}</p>
        <div className="flex flex-wrap justify-center gap-6 pt-2">
          <Button size="small" onClick={() => setDialogOpen(false)}>
            {EXIT_DIALOG.CANCEL}
          </Button>
          <Button size="small" onClick={() => timerStore.getState().stop()}>
            {EXIT_DIALOG.CONFIRM}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
