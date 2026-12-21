"use client";

import { EXIT_DIALOG, SETTINGS, TIMER } from "@/content/copy";
import { ICONS } from "@/content/items";
import { timerStore, useTimer } from "@/stores";
import { useUi } from "@/stores/ui";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import { requestExit, toggleTimer } from "../behaviors";
import IconButton from "../IconButton";
import ObjectHint from "./ObjectHint";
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
        <IconButton icon={ICONS.settings} label={SETTINGS.TITLE} onClick={() => openDialog("settings")} />
        <IconButton icon={ICONS.tasks} label={tasks.label} onClick={tasks.onActivate} />
        <IconButton icon={ICONS.window} label={mini.label} onClick={mini.onActivate} />
      </div>
      <div className="absolute inset-x-0 bottom-6 z-20 short:bottom-3">
        {/* In the corner beside the buttons when there's room, otherwise just above them. */}
        <ObjectHint className="absolute right-4 bottom-full mb-4 narrow:right-2 roomy:right-6 roomy:bottom-0 roomy:mb-0" />
        <div className="[--focus:#FFF7B1] flex flex-wrap items-center justify-center gap-x-6 gap-y-4 px-4 narrow:gap-x-4">
          {"round" in timer && (
            <div className="flex justify-center narrow:w-full short:narrow:sr-only">
              <p className="pixel-box type-button bg-wood-900 px-4 py-2 text-panel narrow:px-3">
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
        <p className="type-body-large text-center">{EXIT_DIALOG.BODY}</p>
      </Dialog>
    </>
  );
}
