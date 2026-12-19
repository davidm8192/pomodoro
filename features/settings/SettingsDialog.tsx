"use client";

import { useRef, useState } from "react";
import { MINI, PLAN_FIELDS, SETTINGS, MENU } from "@/content/copy";
import { NO_SOUND, SOUNDS } from "@/content/sounds";
import { THEMES } from "@/content/themes";
import { PLAN_LIMITS, type MiniWindowView, type Save, type Settings } from "@/core/save/schema";
import { miniWindowSupport } from "@/platform/miniWindow";
import { askToNotify, notifyPermission } from "@/platform/notify";
import { saveStore, useSave, useTimer } from "@/stores";
import { useUi } from "@/stores/ui";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import { Hint, NumberField, Section, Select, Toggle } from "@/ui/Field";
import Tabs from "@/ui/Tabs";
import { ring } from "../alerts";
import { startSession } from "../behaviors";
import { downloadSave, readSave, replaceSave } from "./saveFile";
import { updateSettings } from "./updateSettings";

type TabId = keyof typeof SETTINGS.TABS;

export default function SettingsDialog() {
  const open = useUi((state) => state.dialog === "settings");
  const close = useUi((state) => state.closeDialog);
  const idle = useTimer((state) => state.timer.status === "idle");
  const [tab, setTab] = useState<TabId>("main");

  return (
    <Dialog
      open={open}
      title={SETTINGS.TITLE}
      onClose={close}
      closeLabel="close settings"
      wide
      footer={
        <>
          <Button size="small" onClick={close}>
            {SETTINGS.DONE}
          </Button>
          {idle && (
            <Button
              size="small"
              onClick={() => {
                close();
                startSession();
              }}
            >
              {MENU.START}
            </Button>
          )}
        </>
      }
    >
      <Tabs label={SETTINGS.TITLE} tabs={SETTINGS.TABS} current={tab} onChange={setTab}>
        {tab === "main" && <MainTab />}
        {tab === "more" && <MoreTab />}
        {tab === "save" && <SaveTab />}
      </Tabs>
    </Dialog>
  );
}

function MainTab() {
  const settings = useSave((state) => state.save.settings);
  const themeId = useSave((state) => state.save.profile.themeId);
  const busy = useTimer((state) => state.timer.status !== "idle");

  return (
    <>
      <Section title={SETTINGS.TIMER}>
        <div className="flex justify-center gap-5 px-1 narrow:gap-4">
          {PLAN_FIELDS.map(({ key, label }) => (
            <NumberField
              key={key}
              label={label}
              value={settings.plan[key]}
              {...PLAN_LIMITS[key]}
              onChange={(value) =>
                updateSettings({ plan: { ...saveStore.getState().save.settings.plan, [key]: value } })
              }
            />
          ))}
        </div>
        {busy && <Hint>{SETTINGS.NEXT_SESSION}</Hint>}
      </Section>

      <Section title={SETTINGS.ALARM}>
        <div className="flex items-center gap-5 px-1">
          <Select
            label={SETTINGS.ALARM}
            labelHidden
            value={settings.alarmId}
            options={{
              ...Object.fromEntries(Object.values(SOUNDS).map(({ id, name }) => [id, name])),
              [NO_SOUND]: SETTINGS.NO_ALARM,
            }}
            onChange={(alarmId) => {
              updateSettings({ alarmId });
              ring("break");
            }}
          />
          <Button
            size="icon"
            aria-label={SETTINGS.PREVIEW}
            disabled={settings.alarmId === NO_SOUND}
            onClick={() => ring("break")}
          >
            <svg viewBox="0 0 11 11" shapeRendering="crispEdges" className="size-7 fill-ink" aria-hidden>
              <path d="M0 4h2V3h1V2h1V1h1v9H4V9H3V8H2V7H0zM7 4h1v3H7zM9 2h1v1h1v5h-1v1H9V8h1V3H9z" />
            </svg>
          </Button>
        </div>
        <label className="flex items-center gap-4 px-1 text-xl">
          {SETTINGS.VOLUME}
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.volume}
            disabled={settings.alarmId === NO_SOUND}
            onChange={(event) => updateSettings({ volume: Number(event.target.value) })}
            onPointerUp={() => ring("break")}
            className="pixel-range min-w-0 flex-1 disabled:opacity-50"
          />
        </label>
      </Section>

      <Section title={SETTINGS.THEME}>
        <div role="radiogroup" aria-label={SETTINGS.THEME} className="flex justify-center gap-6 narrow:gap-4">
          {Object.values(THEMES).map(({ id, name, colors }) => (
            <label key={id} className="flex w-20 cursor-pointer flex-col items-center gap-2 text-center text-base leading-tight narrow:w-14">
              <input
                type="radio"
                name="theme"
                value={id}
                checked={id === themeId}
                onChange={() =>
                  saveStore.getState().update((save) => ({ ...save, profile: { ...save.profile, themeId: id } }))
                }
                className="pixel-box size-14 cursor-pointer appearance-none checked:outline-4 checked:outline-offset-8 checked:outline-ink narrow:size-11"
                style={{
                  background: `linear-gradient(${colors.sky} 0 45%, ${colors.panel} 45% 75%, ${colors.field} 75%)`,
                }}
              />
              <span className="mt-1">{name}</span>
            </label>
          ))}
        </div>
      </Section>
    </>
  );
}

function MoreTab() {
  const settings = useSave((state) => state.save.settings);
  const [permission, setPermission] = useState(notifyPermission);
  const support = miniWindowSupport();

  const toggleNotifications = async (on: boolean) => {
    if (!on) return updateSettings({ notifications: false });
    const answer = await askToNotify();
    setPermission(answer);
    updateSettings({ notifications: answer === "granted" });
  };

  return (
    <>
      <div className="flex flex-col gap-2 px-1">
        <Toggle
          label={SETTINGS.AUTO_START}
          checked={settings.autoStartNext}
          onChange={(autoStartNext) => updateSettings({ autoStartNext })}
        />
        <Toggle
          label={SETTINGS.NOTIFICATIONS}
          checked={settings.notifications && permission === "granted"}
          disabled={permission === "unsupported"}
          onChange={toggleNotifications}
        />
        {permission === "denied" && <Hint>{SETTINGS.NOTIFICATIONS_DENIED}</Hint>}
        {permission === "unsupported" && <Hint>{SETTINGS.NOTIFICATIONS_UNSUPPORTED}</Hint>}
        <Toggle
          label={SETTINGS.READABLE_FONT}
          checked={settings.readableFont}
          onChange={(readableFont) => updateSettings({ readableFont })}
        />
        <Select
          label={SETTINGS.MOTION}
          value={settings.motion}
          options={SETTINGS.MOTIONS}
          onChange={(motion) => updateSettings({ motion: motion as Settings["motion"] })}
        />
      </div>
      <Section title={SETTINGS.MINI_WINDOW}>
        {support === "none" ? (
          <Hint>{SETTINGS.MINI_WINDOW_NONE}</Hint>
        ) : (
          <div className="flex flex-col gap-2 px-1">
            <Toggle
              label={SETTINGS.MINI_WINDOW_ON_START}
              checked={settings.miniWindowOnStart}
              onChange={(miniWindowOnStart) => updateSettings({ miniWindowOnStart })}
            />
            {support === "document" ? (
              <Select
                label={SETTINGS.MINI_WINDOW_VIEW}
                value={settings.miniWindowView}
                options={MINI.VIEWS}
                onChange={(view) => updateSettings({ miniWindowView: view as MiniWindowView })}
              />
            ) : (
              <Hint>{SETTINGS.MINI_WINDOW_VIDEO}</Hint>
            )}
          </div>
        )}
      </Section>
    </>
  );
}

function SaveTab() {
  const picker = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Save | null>(null);
  const [message, setMessage] = useState("");

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    const save = await readSave(file);
    setPending(save);
    setMessage(save ? "" : SETTINGS.IMPORT_BAD);
  };

  return (
    <div className="flex flex-col items-center gap-5 text-center text-xl">
      <p>{SETTINGS.SAVE_INTRO}</p>
      <input
        ref={picker}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          void onPick(event.target.files?.[0]);
          event.target.value = ""; // so the same file can be picked again
        }}
      />
      {pending ? (
        <>
          <p className="font-bold">
            {SETTINGS.IMPORT_ASK(
              pending.history.reduce((sum, record) => sum + record.minutes, 0),
              pending.tasks.length,
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <Button size="small" onClick={() => setPending(null)}>
              {SETTINGS.IMPORT_NO}
            </Button>
            <Button
              size="small"
              onClick={() => {
                replaceSave(pending);
                setPending(null);
                setMessage(SETTINGS.IMPORT_DONE);
              }}
            >
              {SETTINGS.IMPORT_YES}
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap justify-center gap-6">
          <Button size="small" onClick={downloadSave}>
            {SETTINGS.EXPORT}
          </Button>
          <Button size="small" onClick={() => picker.current?.click()}>
            {SETTINGS.IMPORT}
          </Button>
        </div>
      )}
      <p role="status">{message}</p>
    </div>
  );
}
