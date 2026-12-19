import { COMPANIONS, DEFAULT_COMPANION } from "@/content/companions";
import { APP_TITLE } from "@/content/copy";
import type { MiniWindowView } from "@/core/save/schema";
import { miniWindowSupport, openFloatingWindow } from "@/platform/miniWindow";
import { createVideoClock, type VideoClock } from "@/platform/videoClock";
import { saveStore, timerStore } from "@/stores";
import { useUi } from "@/stores/ui";
import { updateSettings } from "../settings/updateSettings";
import { clockText, statusText } from "../timerText";

/** A comfortable starting size for each view. The user can resize from there. */
const SIZES: Record<MiniWindowView, { width: number; height: number }> = {
  clock: { width: 300, height: 150 },
  companion: { width: 300, height: 300 },
  tasks: { width: 300, height: 420 },
};

let videoClock: VideoClock | null = null;

/** Gets the video clock ready in browsers that need it. Returns a cleanup. */
export function prepareMiniWindow(): () => void {
  if (miniWindowSupport() !== "video") return () => {};
  const { sheet } = COMPANIONS[saveStore.getState().save.profile.companionId] ?? DEFAULT_COMPANION;
  videoClock = createVideoClock(sheet.src, sheet);
  const show = () => {
    const { timer, now } = timerStore.getState();
    videoClock?.show({ clock: clockText(timer, now), status: statusText(timer) || APP_TITLE });
  };
  show();
  return timerStore.subscribe(show);
}

const closed = () => useUi.setState({ miniWindow: null });

/** Must be called from a click: browsers won't open a floating window otherwise. */
export async function openMiniWindow() {
  if (useUi.getState().miniWindow) return;
  try {
    if (miniWindowSupport() === "document") {
      const size = SIZES[saveStore.getState().save.settings.miniWindowView];
      const opened = await openFloatingWindow(size, APP_TITLE);
      if (opened.closed) return;
      opened.addEventListener("pagehide", closed);
      useUi.setState({ miniWindow: { kind: "document", window: opened } });
    } else if (videoClock) {
      await videoClock.open(closed);
      useUi.setState({ miniWindow: { kind: "video" } });
    }
  } catch (error) {
    // Refused by the browser or the user. The tab title still has the countdown.
    console.warn("Could not open the mini-window.", error);
  }
}

export function closeMiniWindow() {
  const { miniWindow } = useUi.getState();
  if (miniWindow?.kind === "document") miniWindow.window.close();
  else if (miniWindow) void videoClock?.close();
}

export const toggleMiniWindow = () => (useUi.getState().miniWindow ? closeMiniWindow() : void openMiniWindow());

/** Changes what the mini-window shows, and its size to suit. */
export function changeMiniWindowView(miniWindowView: MiniWindowView) {
  updateSettings({ miniWindowView });
  const { miniWindow } = useUi.getState();
  if (miniWindow?.kind !== "document") return;
  const { window: mini } = miniWindow;
  const { width, height } = SIZES[miniWindowView];
  try {
    // resizeTo counts the window's frame, so add it back. Not every browser allows this.
    mini.resizeTo(
      Math.max(width, mini.innerWidth) + mini.outerWidth - mini.innerWidth,
      height + mini.outerHeight - mini.innerHeight,
    );
  } catch {
    // The view still changes, and adapts to the size it has.
  }
}
