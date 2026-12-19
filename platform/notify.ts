export type NotifyPermission = "granted" | "denied" | "default" | "unsupported";

export function notifyPermission(): NotifyPermission {
  return "Notification" in window ? Notification.permission : "unsupported";
}

/** Must be called from a click. */
export async function askToNotify(): Promise<NotifyPermission> {
  if (notifyPermission() === "default") await Notification.requestPermission();
  return notifyPermission();
}

/** Shows a desktop notification. Clicking it brings the app back to the front. */
export function notify(title: string, body: string) {
  if (notifyPermission() !== "granted") return;
  try {
    // One tag, so a new notice replaces the last. Silent, because the alarm has its own sound.
    const notice = new Notification(title, { body, tag: "pomodoro", silent: true, icon: "/sprites/clock.png" });
    notice.onclick = () => {
      window.focus();
      notice.close();
    };
  } catch {
    // Some mobile browsers only allow these from a service worker.
  }
}
