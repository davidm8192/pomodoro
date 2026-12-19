"use client";

import { EXIT_DIALOG, SETTINGS, TIMER } from "@/content/copy";
import { ICONS } from "@/content/items";
import { timerStore, useTimer } from "@/stores";
import { useUi } from "@/stores/ui";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import { requestExit, toggleTimer } from "../behaviors";
import IconButton from "../IconButton";
import { useInteraction } from "../useInteractions";
import { skipText, statusText, toggleText } from "../timerText";

/** Plain buttons for everything the room's objects do, plus spoken phase changes. */
export default function CabinHud() {
  const timer = useTimer((state) => state.timer);
  const { dialog, openDialog, closeDialog } = useUi();
  const tasks = useInteraction("tasks");
  const mini = useInteraction("window");
  const toggle = toggleText(timer);
  const skip = skipText(timer);

  return (
    <>
      <p role="status" className="sr-only">
        {statusText(timer)}
      </p>
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-3 narrow:top-2 narrow:right-2 narrow:flex-row-reverse">
        <IconButton icon={ICONS.settings} label={SETTINGS.TITLE} onClick={() => openDialog("settings")} labelSide="below" />
        <IconButton icon={ICONS.tasks} label={tasks.label} onClick={tasks.onActivate} labelSide="below" />
        <IconButton icon={ICONS.window} label={mini.label} onClick={mini.onActivate} labelSide="below" />
      </div>
      <div className="absolute inset-x-0 bottom-6 z-20 [--focus:#FFF7B1] flex flex-wrap items-center justify-center gap-x-6 gap-y-4 px-4 narrow:gap-x-4 short:bottom-3">
        {"round" in timer && (
          <div className="flex justify-center narrow:w-full short:narrow:sr-only">
            <p className="pixel-box bg-wood-900 px-4 py-1.5 font-pixelify text-lg tracking-wider text-panel narrow:px-3 narrow:text-base">
              {TIMER.SESSION(timer.round, timer.plan.sessions)}
            </p>
          </div>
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
      <Dialog open={dialog === "exit"} title={EXIT_DIALOG.TITLE} onClose={closeDialog}
        footer={
          <>
            <Button size="small" onClick={closeDialog}>
              {EXIT_DIALOG.CANCEL}
            </Button>
            <Button size="small" onClick={() => timerStore.getState().stop()}>
              {EXIT_DIALOG.CONFIRM}
            </Button>
          </>
        }
      >
        <p className="text-center text-xl">{EXIT_DIALOG.BODY}</p>
      </Dialog>
    </>
  );
}
