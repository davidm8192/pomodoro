"use client";

import { APP_TITLE, MENU, PLAN_FIELDS, SETTINGS } from "@/content/copy";
import { ICONS } from "@/content/items";
import type { CompanionDef } from "@/content/types";
import type { Plan } from "@/core/timer/types";
import { saveStore, useSave } from "@/stores";
import { useUi } from "@/stores/ui";
import ArcText from "@/ui/ArcText";
import Button from "@/ui/Button";
import Panel from "@/ui/Panel";
import Stepper from "@/ui/Stepper";
import Companion from "@/world/Companion";
import { px } from "@/world/Sprite";
import { startSession } from "../behaviors";
import IconButton from "../IconButton";
import ObjectHint from "../hud/ObjectHint";
import { updateSettings } from "../settings/updateSettings";

export default function Menu({ companion }: { companion: CompanionDef }) {
  const plan = useSave((state) => state.save.settings.plan);

  const setPlan = (change: Partial<Plan>) =>
    updateSettings({ plan: { ...saveStore.getState().save.settings.plan, ...change } });

  return (
    <main className="absolute inset-0 z-20 overflow-x-hidden overflow-y-auto">
      <div className="flex min-h-full flex-col items-center justify-center px-4 py-3">
        <h1 aria-label={APP_TITLE} className="flex flex-col items-center leading-none text-title">
          <span className="type-display [margin-inline-end:-0.25em] tiny:text-[min(2rem,11cqw)]">
            {MENU.TITLE}
          </span>
          <ArcText text={MENU.SUBTITLE} className="type-subtitle -mt-1 gap-2 short:[--u:2px] tiny:hidden" />
        </h1>
        {/* The companion peeks over the panel, which hides its last two pixel rows. */}
        <div className="tiny:hidden" style={{ marginBottom: px(-2) }}>
          <Companion companion={companion} pose="idle" />
        </div>
        <Panel className="relative flex w-full max-w-[34rem] flex-col items-center gap-3 px-14 pt-4 pb-6 short:max-w-[30rem] short:gap-1.5 short:px-8 short:pt-5 short:pb-4 narrow:px-5 short:narrow:px-5 tiny:mt-7">
          {/* Sits inside the corner, or straddles it when the controls need the room. */}
          <IconButton
            icon={ICONS.settings}
            label={SETTINGS.TITLE}
            onClick={() => useUi.getState().openDialog("settings")}
            className="absolute top-3 right-3 narrow:-top-6 narrow:right-1 short:-top-6 short:right-1"
          />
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
          <Button className="mt-3 short:mt-2" onClick={startSession}>
            {MENU.START}
          </Button>
        </Panel>
      </div>
      <ObjectHint className="fixed right-4 bottom-4 narrow:right-2 narrow:bottom-2" />
    </main>
  );
}
