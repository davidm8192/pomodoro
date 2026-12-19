"use client";

import { APP_TITLE, COMING_SOON, MENU, PLAN_FIELDS } from "@/content/copy";
import { sprite } from "@/content/items";
import type { CompanionDef } from "@/content/types";
import type { Plan } from "@/core/timer/types";
import { saveStore, timerStore, useSave } from "@/stores";
import ArcText from "@/ui/ArcText";
import Button from "@/ui/Button";
import Panel from "@/ui/Panel";
import Stepper from "@/ui/Stepper";
import Companion from "@/world/Companion";
import Sprite, { px } from "@/world/Sprite";

const GEAR = sprite("gear", 21, 21);

export default function Menu({ companion }: { companion: CompanionDef }) {
  const plan = useSave((state) => state.save.settings.plan);

  const setPlan = (change: Partial<Plan>) =>
    saveStore.getState().update((save) => ({
      ...save,
      settings: { ...save.settings, plan: { ...save.settings.plan, ...change } },
    }));

  return (
    <main className="absolute inset-0 z-20 overflow-x-hidden overflow-y-auto">
      <div className="flex min-h-full flex-col items-center justify-center px-4 py-3">
        <h1 aria-label={APP_TITLE} className="flex flex-col items-center font-pixelify leading-none text-title">
          <span className="text-[min(6rem,11cqh,11cqw)] font-bold tracking-title [margin-inline-end:-0.25em] tiny:text-[min(2rem,11cqw)]">
            {MENU.TITLE}
          </span>
          <ArcText text={MENU.SUBTITLE} className="-mt-1 gap-2 text-[min(4rem,8cqh,12cqw)] short:[--u:2px] tiny:hidden" />
        </h1>
        {/* The companion peeks over the panel, which hides its last two pixel rows. */}
        <div className="tiny:hidden" style={{ marginBottom: px(-2) }}>
          <Companion companion={companion} pose="idle" />
        </div>
        <Panel className="relative flex w-full max-w-[34rem] flex-col items-center gap-3 px-14 pt-4 pb-6 short:max-w-[30rem] short:gap-1.5 short:px-8 short:pt-5 short:pb-4 narrow:px-5 short:narrow:px-5 tiny:mt-7">
          {/* Sits inside the corner, or straddles it when the controls need the room. */}
          <button
            type="button"
            aria-label={`settings, ${COMING_SOON}`}
            aria-disabled
            className="world-object absolute top-3 right-3 p-px hover:z-10 focus-visible:z-10 [--px:2px] narrow:-top-6 narrow:right-1 short:-top-6 short:right-1"
          >
            <span className="world-art block" data-enabled={false}>
              <Sprite sprite={GEAR} />
            </span>
            <span aria-hidden className="world-label" data-align="end">
              settings · {COMING_SOON}
            </span>
          </button>
          {PLAN_FIELDS.map(({ key, label, options, inMinutes }) => (
            <Stepper
              key={key}
              label={label}
              value={plan[key]}
              options={options}
              unit={inMinutes ? MENU.MINUTES : undefined}
              onChange={(value) => setPlan({ [key]: value })}
            />
          ))}
          <Button className="mt-3 short:mt-2" onClick={() => timerStore.getState().start(plan)}>
            {MENU.START}
          </Button>
        </Panel>
      </div>
    </main>
  );
}
